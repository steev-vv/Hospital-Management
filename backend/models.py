from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from enum import Enum
from datetime import datetime


class UserRole(str, Enum):
    patient = "patient"
    doctor = "doctor"
    admin = "admin"


class AppointmentStatus(str, Enum):
    pending = "pending"
    confirmed = "confirmed"
    completed = "completed"
    cancelled = "cancelled"
    no_show = "no-show"
    rescheduled = "rescheduled"


# ─── Auth Models ───
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = ""


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    name: str
    user_id: str


# ─── Doctor Models ───
class DoctorCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    specialization: str
    qualification: str
    experience: int = 0
    phone: Optional[str] = ""
    bio: Optional[str] = ""
    available_days: List[str] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    available_slots: List[str] = [
        "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
        "12:00", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"
    ]
    consultation_fee: float = 500.0


class DoctorUpdate(BaseModel):
    name: Optional[str] = None
    specialization: Optional[str] = None
    qualification: Optional[str] = None
    experience: Optional[int] = None
    phone: Optional[str] = None
    bio: Optional[str] = None
    available_days: Optional[List[str]] = None
    available_slots: Optional[List[str]] = None
    consultation_fee: Optional[float] = None


# ─── Appointment Models ───
class AppointmentCreate(BaseModel):
    doctor_id: str
    date: str  # YYYY-MM-DD
    time_slot: str  # HH:MM
    reason: Optional[str] = ""


class AppointmentUpdate(BaseModel):
    status: Optional[AppointmentStatus] = None
    date: Optional[str] = None
    time_slot: Optional[str] = None
    doctor_id: Optional[str] = None


# ─── Chat Models ───
class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str
    type: str = "text"  # text, availability, faq
