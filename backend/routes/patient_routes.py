from fastapi import APIRouter, HTTPException, Depends, Query
from models import AppointmentCreate
from auth import get_current_user, require_role
from database import doctors_collection, appointments_collection
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api", tags=["Patient"])


@router.get("/doctors")
async def list_doctors(specialization: str = Query(None)):
    query = {}
    if specialization:
        query["specialization"] = {"$regex": specialization, "$options": "i"}
    
    doctors = []
    cursor = doctors_collection.find(query)
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        doc.pop("password", None)
        doc.pop("user_id", None)
        doctors.append(doc)
    return {"doctors": doctors}


@router.get("/specializations")
async def list_specializations():
    specializations = await doctors_collection.distinct("specialization")
    return {"specializations": specializations}


@router.get("/doctors/{doctor_id}")
async def get_doctor(doctor_id: str):
    doctor = await doctors_collection.find_one({"_id": ObjectId(doctor_id)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    doctor["_id"] = str(doctor["_id"])
    doctor.pop("password", None)
    return {"doctor": doctor}


@router.get("/doctors/{doctor_id}/available-slots")
async def get_available_slots(doctor_id: str, date: str = Query(...)):
    doctor = await doctors_collection.find_one({"_id": ObjectId(doctor_id)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    # Check if the date falls on an available day
    from datetime import datetime as dt
    try:
        date_obj = dt.strptime(date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")
    
    day_name = date_obj.strftime("%A")
    if day_name not in doctor.get("available_days", []):
        return {"available_slots": [], "message": f"Doctor is not available on {day_name}"}
    
    # Get already booked slots for this doctor on this date
    booked = []
    cursor = appointments_collection.find({
        "doctor_id": doctor_id,
        "date": date,
        "status": {"$nin": ["cancelled"]}
    })
    async for appt in cursor:
        booked.append(appt["time_slot"])
    
    # Filter available slots
    all_slots = doctor.get("available_slots", [])
    available = [s for s in all_slots if s not in booked]
    
    return {"available_slots": available, "booked_slots": booked}


@router.post("/appointments")
async def book_appointment(
    appt: AppointmentCreate,
    current_user: dict = Depends(require_role("patient"))
):
    # Verify doctor exists
    doctor = await doctors_collection.find_one({"_id": ObjectId(appt.doctor_id)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    # Check slot availability
    existing = await appointments_collection.find_one({
        "doctor_id": appt.doctor_id,
        "date": appt.date,
        "time_slot": appt.time_slot,
        "status": {"$nin": ["cancelled"]}
    })
    if existing:
        raise HTTPException(status_code=400, detail="This time slot is already booked")
    
    appointment_doc = {
        "patient_id": current_user["_id"],
        "patient_name": current_user["name"],
        "patient_email": current_user["email"],
        "doctor_id": appt.doctor_id,
        "doctor_name": doctor["name"],
        "specialization": doctor["specialization"],
        "date": appt.date,
        "time_slot": appt.time_slot,
        "reason": appt.reason,
        "status": "pending",
        "created_at": datetime.utcnow().isoformat(),
    }
    
    result = await appointments_collection.insert_one(appointment_doc)
    appointment_doc["_id"] = str(result.inserted_id)
    
    return {"message": "Appointment booked successfully", "appointment": appointment_doc}


@router.get("/appointments/my")
async def my_appointments(current_user: dict = Depends(require_role("patient"))):
    appointments = []
    cursor = appointments_collection.find(
        {"patient_id": current_user["_id"]}
    ).sort("created_at", -1)
    
    async for appt in cursor:
        appt["_id"] = str(appt["_id"])
        appointments.append(appt)
    
    return {"appointments": appointments}


@router.put("/appointments/{appointment_id}/cancel")
async def cancel_appointment(
    appointment_id: str,
    current_user: dict = Depends(require_role("patient"))
):
    appt = await appointments_collection.find_one({"_id": ObjectId(appointment_id)})
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    if appt["patient_id"] != current_user["_id"]:
        raise HTTPException(status_code=403, detail="Not your appointment")
    
    if appt["status"] not in ["pending", "confirmed"]:
        raise HTTPException(status_code=400, detail="Cannot cancel this appointment")
    
    await appointments_collection.update_one(
        {"_id": ObjectId(appointment_id)},
        {"$set": {"status": "cancelled"}}
    )
    
    return {"message": "Appointment cancelled successfully"}
