from fastapi import APIRouter, HTTPException, Depends
from models import DoctorCreate, DoctorUpdate, AppointmentUpdate
from auth import require_role, hash_password
from database import users_collection, doctors_collection, appointments_collection
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard")
async def admin_dashboard(current_user: dict = Depends(require_role("admin"))):
    total_patients = await users_collection.count_documents({"role": "patient"})
    total_doctors = await doctors_collection.count_documents({})
    total_appointments = await appointments_collection.count_documents({})
    pending = await appointments_collection.count_documents({"status": "pending"})
    confirmed = await appointments_collection.count_documents({"status": "confirmed"})
    completed = await appointments_collection.count_documents({"status": "completed"})
    cancelled = await appointments_collection.count_documents({"status": "cancelled"})
    
    return {
        "stats": {
            "total_patients": total_patients,
            "total_doctors": total_doctors,
            "total_appointments": total_appointments,
            "pending": pending,
            "confirmed": confirmed,
            "completed": completed,
            "cancelled": cancelled,
        }
    }


# ─── Appointment Management ───
@router.get("/appointments")
async def all_appointments(current_user: dict = Depends(require_role("admin"))):
    appointments = []
    cursor = appointments_collection.find().sort("created_at", -1)
    async for appt in cursor:
        appt["_id"] = str(appt["_id"])
        appointments.append(appt)
    return {"appointments": appointments}


@router.put("/appointments/{appointment_id}")
async def update_appointment(
    appointment_id: str,
    update_data: AppointmentUpdate,
    current_user: dict = Depends(require_role("admin"))
):
    appt = await appointments_collection.find_one({"_id": ObjectId(appointment_id)})
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    update_fields = {}
    
    if update_data.status:
        update_fields["status"] = update_data.status.value
    
    if update_data.date:
        update_fields["date"] = update_data.date
    
    if update_data.time_slot:
        update_fields["time_slot"] = update_data.time_slot
    
    if update_data.doctor_id:
        # Reassign to new doctor
        new_doctor = await doctors_collection.find_one({"_id": ObjectId(update_data.doctor_id)})
        if not new_doctor:
            raise HTTPException(status_code=404, detail="New doctor not found")
        update_fields["doctor_id"] = update_data.doctor_id
        update_fields["doctor_name"] = new_doctor["name"]
        update_fields["specialization"] = new_doctor["specialization"]
    
    if not update_fields:
        raise HTTPException(status_code=400, detail="No update fields provided")
    
    update_fields["updated_at"] = datetime.utcnow().isoformat()
    
    await appointments_collection.update_one(
        {"_id": ObjectId(appointment_id)},
        {"$set": update_fields}
    )
    
    return {"message": "Appointment updated successfully"}


@router.delete("/appointments/{appointment_id}")
async def delete_appointment(
    appointment_id: str,
    current_user: dict = Depends(require_role("admin"))
):
    result = await appointments_collection.delete_one({"_id": ObjectId(appointment_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment deleted"}


# ─── Doctor Management ───
@router.get("/doctors")
async def all_doctors(current_user: dict = Depends(require_role("admin"))):
    doctors = []
    cursor = doctors_collection.find()
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        doc.pop("password", None)
        doctors.append(doc)
    return {"doctors": doctors}


@router.post("/doctors")
async def add_doctor(
    doctor_data: DoctorCreate,
    current_user: dict = Depends(require_role("admin"))
):
    # Check if email already used
    existing = await users_collection.find_one({"email": doctor_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user account for doctor
    user_doc = {
        "name": doctor_data.name,
        "email": doctor_data.email,
        "password": hash_password(doctor_data.password),
        "phone": doctor_data.phone,
        "role": "doctor",
        "created_at": datetime.utcnow().isoformat(),
    }
    user_result = await users_collection.insert_one(user_doc)
    user_id = str(user_result.inserted_id)
    
    # Create doctor profile
    doctor_doc = {
        "user_id": user_id,
        "name": doctor_data.name,
        "email": doctor_data.email,
        "specialization": doctor_data.specialization,
        "qualification": doctor_data.qualification,
        "experience": doctor_data.experience,
        "phone": doctor_data.phone,
        "bio": doctor_data.bio,
        "available_days": doctor_data.available_days,
        "available_slots": doctor_data.available_slots,
        "consultation_fee": doctor_data.consultation_fee,
        "created_at": datetime.utcnow().isoformat(),
    }
    result = await doctors_collection.insert_one(doctor_doc)
    doctor_doc["_id"] = str(result.inserted_id)
    
    return {"message": "Doctor added successfully", "doctor": doctor_doc}


@router.put("/doctors/{doctor_id}")
async def update_doctor(
    doctor_id: str,
    update_data: DoctorUpdate,
    current_user: dict = Depends(require_role("admin"))
):
    doctor = await doctors_collection.find_one({"_id": ObjectId(doctor_id)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    update_fields = {}
    for field, value in update_data.model_dump(exclude_none=True).items():
        update_fields[field] = value
    
    if not update_fields:
        raise HTTPException(status_code=400, detail="No update fields provided")
    
    await doctors_collection.update_one(
        {"_id": ObjectId(doctor_id)},
        {"$set": update_fields}
    )
    
    return {"message": "Doctor updated successfully"}


@router.delete("/doctors/{doctor_id}")
async def delete_doctor(
    doctor_id: str,
    current_user: dict = Depends(require_role("admin"))
):
    doctor = await doctors_collection.find_one({"_id": ObjectId(doctor_id)})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    # Delete user account too
    if "user_id" in doctor:
        await users_collection.delete_one({"_id": ObjectId(doctor["user_id"])})
    
    await doctors_collection.delete_one({"_id": ObjectId(doctor_id)})
    
    return {"message": "Doctor deleted successfully"}


# ─── Patient Management ───
@router.get("/patients")
async def all_patients(current_user: dict = Depends(require_role("admin"))):
    patients = []
    cursor = users_collection.find({"role": "patient"})
    async for patient in cursor:
        patient["_id"] = str(patient["_id"])
        patient.pop("password", None)
        patients.append(patient)
    return {"patients": patients}
