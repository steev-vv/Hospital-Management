from fastapi import APIRouter, Depends
from models import ChatRequest, ChatResponse
from auth import get_current_user
from database import doctors_collection, appointments_collection
from config import GEMINI_API_KEY
from typing import Optional
import json

router = APIRouter(prefix="/api", tags=["Chatbot"])

# ─── Gemini Setup ───
gemini_model = None

if GEMINI_API_KEY:
    try:
        from google import genai
        client = genai.Client(api_key=GEMINI_API_KEY)
        gemini_model = "gemini-2.0-flash-lite"
        print("✅ Gemini AI chatbot enabled (model: gemini-2.0-flash-lite)")
    except Exception as e:
        print(f"⚠️ Gemini setup failed: {e}. Falling back to FAQ mode.")
else:
    print("ℹ️  No GEMINI_API_KEY set. Chatbot running in FAQ-only mode.")


# ─── FAQ Data (always available as fallback) ───
FAQ_DATA = {
    "visiting hours": "🕐 Our hospital visiting hours are from 9:00 AM to 8:00 PM, seven days a week. ICU visiting hours are limited to 11:00 AM - 12:00 PM and 5:00 PM - 6:00 PM.",
    "emergency": "🚨 For emergencies, please call our 24/7 emergency helpline at 108 or visit our Emergency Department directly. No appointment needed.",
    "parking": "🅿️ Free parking is available in our multi-level parking garage. Valet parking is also available at the main entrance for ₹100.",
    "insurance": "💳 We accept all major insurance providers including Star Health, ICICI Lombard, HDFC Ergo, Bajaj Allianz, and more. Please bring your insurance card for cashless treatment.",
    "pharmacy": "💊 Our in-house pharmacy is open 24/7 and is located on the ground floor near the main lobby.",
    "lab": "🔬 Our diagnostic lab operates from 7:00 AM to 9:00 PM. Fasting blood tests should be done before 10:00 AM.",
    "reports": "📋 Lab reports are usually available within 24-48 hours. You can collect them from the lab or access them through our patient portal.",
    "wifi": "📶 Free WiFi is available throughout the hospital. Network: Hospital-Guest, Password: health2024",
    "cafeteria": "🍽️ Our cafeteria is open from 7:00 AM to 10:00 PM serving healthy meals. A juice bar is open 24/7.",
    "ambulance": "🚑 Ambulance services are available 24/7. Call 108 for emergency ambulance or contact our dispatch at the front desk.",
    "appointment": "📅 You can book appointments through this portal! Go to 'Book Appointment', select your specialization and preferred doctor, then choose a date and time slot.",
    "cancel": "❌ To cancel an appointment, go to 'My Appointments' and click the cancel button on any pending appointment. Cancellations are free if done 24 hours before.",
    "payment": "💰 We accept Cash, Credit/Debit Cards, UPI, and Net Banking. EMI options are available for bills above ₹10,000.",
    "departments": "🏥 Our departments include: Cardiology, Dermatology, Neurology, Orthopedics, Pediatrics, General Medicine, ENT, Ophthalmology, Gynecology, and Psychiatry.",
    "registration": "📝 New patients can register at the front desk or sign up through our online portal. Keep your Aadhaar/ID card handy.",
    "timings": "⏰ OPD timings are 9:00 AM to 5:00 PM (Monday to Saturday). Sunday: Emergency services only.",
    "covid": "😷 COVID-19 testing and vaccination are available. RT-PCR results in 24 hours. Walk-in vaccination from 9 AM to 3 PM.",
    "feedback": "📝 We value your feedback! Please share at the front desk, through our website, or email us at feedback@hospital.com.",
}


def find_faq_match(message: str) -> Optional[str]:
    message_lower = message.lower().strip()

    for key, response in FAQ_DATA.items():
        if key in message_lower:
            return response

    keyword_map = {
        ("visit", "hour", "timing", "time", "open", "close"): "timings",
        ("emergency", "urgent", "accident"): "emergency",
        ("park", "car", "vehicle"): "parking",
        ("insur", "cashless", "claim"): "insurance",
        ("pharma", "medicine", "drug", "tablet"): "pharmacy",
        ("lab", "test", "blood", "diagnostic", "xray", "scan"): "lab",
        ("report", "result"): "reports",
        ("wifi", "internet", "network"): "wifi",
        ("food", "eat", "canteen", "cafe", "meal"): "cafeteria",
        ("ambulance", "transport"): "ambulance",
        ("book", "appointment", "schedule"): "appointment",
        ("cancel", "reschedule"): "cancel",
        ("pay", "bill", "cost", "fee", "charge", "price"): "payment",
        ("department", "specialit", "specializ", "ward"): "departments",
        ("register", "registration", "new patient", "sign up"): "registration",
        ("covid", "corona", "vaccine", "vaccination"): "covid",
        ("feedback", "complaint", "suggest"): "feedback",
    }

    for keywords, faq_key in keyword_map.items():
        if any(kw in message_lower for kw in keywords):
            return FAQ_DATA.get(faq_key)

    return None


async def get_doctors_context() -> str:
    """Build a context string of all doctors for Gemini."""
    doctors_info = []
    cursor = doctors_collection.find()
    async for doc in cursor:
        info = (
            f"- {doc['name']} | {doc.get('specialization', 'N/A')} | "
            f"{doc.get('qualification', 'N/A')} | {doc.get('experience', 0)} yrs exp | "
            f"₹{doc.get('consultation_fee', 'N/A')} | "
            f"Available: {', '.join(doc.get('available_days', []))} | "
            f"Slots: {', '.join(doc.get('available_slots', []))}"
        )
        doctors_info.append(info)
    return "\n".join(doctors_info) if doctors_info else "No doctors currently available."


async def check_doctor_availability(message: str) -> Optional[str]:
    message_lower = message.lower()

    availability_keywords = ["available", "availability", "free", "when can i see", "slot", "open"]
    if not any(kw in message_lower for kw in availability_keywords):
        return None

    doctors = []
    cursor = doctors_collection.find()
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        doctors.append(doc)

    matched_doctor = None
    for doctor in doctors:
        name_parts = doctor["name"].lower().split()
        for part in name_parts:
            if len(part) > 2 and part in message_lower:
                matched_doctor = doctor
                break
        if matched_doctor:
            break

    if not matched_doctor:
        for doctor in doctors:
            spec = doctor.get("specialization", "").lower()
            if spec and spec in message_lower:
                matched_doctor = doctor
                break

    if matched_doctor:
        days = ", ".join(matched_doctor.get("available_days", []))
        slots = matched_doctor.get("available_slots", [])
        slot_str = ", ".join(slots[:6])
        if len(slots) > 6:
            slot_str += f" ... and {len(slots) - 6} more"

        return (
            f"👨‍⚕️ **{matched_doctor['name']}** ({matched_doctor.get('specialization', 'N/A')})\n\n"
            f"📅 Available Days: {days}\n"
            f"⏰ Time Slots: {slot_str}\n"
            f"💰 Consultation Fee: ₹{matched_doctor.get('consultation_fee', 'N/A')}\n\n"
            f"Would you like to book an appointment? Go to 'Book Appointment' in the menu!"
        )

    if doctors:
        response = "👨‍⚕️ Here are our available doctors:\n\n"
        for doc in doctors[:5]:
            response += f"• **{doc['name']}** — {doc.get('specialization', 'N/A')}\n"
        if len(doctors) > 5:
            response += f"\n...and {len(doctors) - 5} more doctors. Use 'Browse Doctors' to see all!"
        return response

    return None


async def ask_gemini(user_message: str) -> Optional[str]:
    """Send message to Gemini with hospital context."""
    if not gemini_model:
        return None

    try:
        doctors_context = await get_doctors_context()

        system_prompt = f"""You are SAMS Assistant, a friendly and helpful AI chatbot for a hospital management system called SAMS Hospital.

Your responsibilities:
1. Answer general health-related questions (symptoms, first aid, when to see a doctor, wellness tips)
2. Provide hospital information (use the data below)
3. Help with doctor availability queries (use doctor data below)
4. Answer any general knowledge questions politely
5. For appointment booking, guide users to use the 'Book Appointment' feature in the portal

Hospital Information:
- OPD Timings: 9:00 AM to 5:00 PM (Mon-Sat), Sunday: Emergency only
- Visiting Hours: 9:00 AM to 8:00 PM daily
- Emergency: 24/7, call 108
- Pharmacy: 24/7, ground floor
- Lab: 7:00 AM to 9:00 PM
- Insurance: Star Health, ICICI Lombard, HDFC Ergo, Bajaj Allianz, etc.
- Payment: Cash, Cards, UPI, Net Banking
- Departments: Cardiology, Dermatology, Neurology, Orthopedics, Pediatrics, General Medicine, ENT, Ophthalmology, Gynecology, Psychiatry

Available Doctors:
{doctors_context}

Rules:
- Keep responses concise (2-4 sentences for simple questions, more for detailed queries)
- Use emojis sparingly to keep it friendly
- Never diagnose conditions — always recommend consulting a doctor for medical concerns
- If asked about something unrelated to health/hospital, still answer politely but briefly
- Format responses with clear line breaks for readability
"""

        response = client.models.generate_content(
            model=gemini_model,
            contents=f"{system_prompt}\n\nUser: {user_message}",
        )
        return response.text
    except Exception as e:
        print(f"Gemini error: {e}")
        return None


@router.post("/chat", response_model=ChatResponse)
async def chat(chat_req: ChatRequest, current_user: dict = Depends(get_current_user)):
    message = chat_req.message.strip()

    if not message:
        return ChatResponse(reply="Please type a message!", type="text")

    # 1. Check doctor availability first (dynamic query — always works)
    availability_response = await check_doctor_availability(message)
    if availability_response:
        return ChatResponse(reply=availability_response, type="availability")

    # 2. Check FAQ for hospital-specific questions
    faq_response = find_faq_match(message)
    if faq_response:
        return ChatResponse(reply=faq_response, type="faq")

    # 3. If Gemini is available, use it for general questions
    gemini_response = await ask_gemini(message)
    if gemini_response:
        return ChatResponse(reply=gemini_response, type="ai")

    # 4. Fallback
    return ChatResponse(
        reply=(
            "🤔 I'm not sure about that. Here are some things I can help with:\n\n"
            "• Hospital timings & visiting hours\n"
            "• Doctor availability (try: 'Is Dr. Smith available?')\n"
            "• Emergency services\n"
            "• Insurance & payment info\n"
            "• Pharmacy & lab services\n"
            "• Appointment booking help\n\n"
            "Try asking one of these topics!"
        ),
        type="text"
    )
