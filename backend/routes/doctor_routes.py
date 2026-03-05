from fastapi import APIRouter, HTTPException, Depends
from models import AppointmentStatus
from auth import require_role
from database import appointments_collection
from bson import ObjectId

router = APIRouter(prefix="/api/doctor", tags=["Doctor"])


@router.get("/appointments")
async def doctor_appointments(current_user: dict = Depends(require_role("doctor"))):
    # Find the doctor's doctor_id from doctors collection
    from database import doctors_collection
    doctor = await doctors_collection.find_one({"user_id": current_user["_id"]})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    
    doctor_id = str(doctor["_id"])
    
    appointments = []
    cursor = appointments_collection.find(
        {"doctor_id": doctor_id}
    ).sort("date", -1)
    
    async for appt in cursor:
        appt["_id"] = str(appt["_id"])
        appointments.append(appt)
    
    return {"appointments": appointments}


@router.get("/profile")
async def doctor_profile(current_user: dict = Depends(require_role("doctor"))):
    from database import doctors_collection
    doctor = await doctors_collection.find_one({"user_id": current_user["_id"]})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    
    doctor["_id"] = str(doctor["_id"])
    doctor.pop("password", None)
    return {"doctor": doctor}


@router.put("/appointments/{appointment_id}/status")
async def update_appointment_status(
    appointment_id: str,
    status_update: dict,
    current_user: dict = Depends(require_role("doctor"))
):
    from database import doctors_collection
    doctor = await doctors_collection.find_one({"user_id": current_user["_id"]})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    
    doctor_id = str(doctor["_id"])
    
    appt = await appointments_collection.find_one({"_id": ObjectId(appointment_id)})
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    if appt["doctor_id"] != doctor_id:
        raise HTTPException(status_code=403, detail="Not your appointment")
    
    new_status = status_update.get("status")
    if new_status not in ["completed", "no-show", "confirmed"]:
        raise HTTPException(status_code=400, detail="Invalid status. Use: completed, no-show, confirmed")
    
    await appointments_collection.update_one(
        {"_id": ObjectId(appointment_id)},
        {"$set": {"status": new_status}}
    )
    
    return {"message": f"Appointment marked as {new_status}"}
