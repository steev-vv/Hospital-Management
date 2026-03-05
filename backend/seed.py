from database import users_collection, doctors_collection
from auth import hash_password
from datetime import datetime


ADMIN_DATA = {
    "name": "Admin",
    "email": "admin@hospital.com",
    "password": hash_password("admin123"),
    "phone": "9999999999",
    "role": "admin",
    "created_at": datetime.utcnow().isoformat(),
}

DOCTORS_DATA = [
    {
        "name": "Dr. Sarah Smith",
        "email": "dr.smith@hospital.com",
        "password": "doctor123",
        "specialization": "Cardiology",
        "qualification": "MD, DM Cardiology",
        "experience": 12,
        "phone": "9876543210",
        "bio": "Experienced cardiologist specializing in interventional cardiology and heart failure management.",
        "available_days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "available_slots": ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30"],
        "consultation_fee": 800.0,
    },
    {
        "name": "Dr. James Jones",
        "email": "dr.jones@hospital.com",
        "password": "doctor123",
        "specialization": "Dermatology",
        "qualification": "MD Dermatology",
        "experience": 8,
        "phone": "9876543211",
        "bio": "Dermatologist with expertise in cosmetic dermatology, skin allergies, and laser treatments.",
        "available_days": ["Monday", "Wednesday", "Friday", "Saturday"],
        "available_slots": ["10:00", "10:30", "11:00", "11:30", "12:00", "14:00", "14:30", "15:00"],
        "consultation_fee": 600.0,
    },
    {
        "name": "Dr. Priya Patel",
        "email": "dr.patel@hospital.com",
        "password": "doctor123",
        "specialization": "Pediatrics",
        "qualification": "MD Pediatrics, Fellowship in Neonatology",
        "experience": 15,
        "phone": "9876543212",
        "bio": "Senior pediatrician specializing in child healthcare, vaccinations, and neonatal care.",
        "available_days": ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"],
        "available_slots": ["09:00", "09:30", "10:00", "10:30", "11:00", "14:00", "14:30", "15:00", "15:30", "16:00"],
        "consultation_fee": 700.0,
    },
    {
        "name": "Dr. Michael Wilson",
        "email": "dr.wilson@hospital.com",
        "password": "doctor123",
        "specialization": "Orthopedics",
        "qualification": "MS Orthopedics, Fellowship in Joint Replacement",
        "experience": 20,
        "phone": "9876543213",
        "bio": "Leading orthopedic surgeon with expertise in joint replacement, sports injuries, and spine surgery.",
        "available_days": ["Tuesday", "Wednesday", "Thursday", "Friday"],
        "available_slots": ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30"],
        "consultation_fee": 1000.0,
    },
    {
        "name": "Dr. Emily Chen",
        "email": "dr.chen@hospital.com",
        "password": "doctor123",
        "specialization": "Neurology",
        "qualification": "MD, DM Neurology",
        "experience": 10,
        "phone": "9876543214",
        "bio": "Neurologist specializing in stroke management, epilepsy, and neurodegenerative disorders.",
        "available_days": ["Monday", "Tuesday", "Wednesday", "Thursday"],
        "available_slots": ["10:00", "10:30", "11:00", "11:30", "12:00", "14:00", "14:30", "15:00", "15:30"],
        "consultation_fee": 900.0,
    },
    {
        "name": "Dr. Carlos Garcia",
        "email": "dr.garcia@hospital.com",
        "password": "doctor123",
        "specialization": "General Medicine",
        "qualification": "MD General Medicine",
        "experience": 6,
        "phone": "9876543215",
        "bio": "General physician handling common ailments, preventive health checkups, and chronic disease management.",
        "available_days": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        "available_slots": ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"],
        "consultation_fee": 500.0,
    },
]


async def seed_database():
    """Seed admin and doctor accounts if they don't exist."""
    
    # Seed Admin
    existing_admin = await users_collection.find_one({"email": ADMIN_DATA["email"]})
    if not existing_admin:
        await users_collection.insert_one(ADMIN_DATA)
        print("✅ Admin account seeded: admin@hospital.com / admin123")
    else:
        print("ℹ️  Admin account already exists")
    
    # Seed Doctors
    for doctor_data in DOCTORS_DATA:
        existing = await users_collection.find_one({"email": doctor_data["email"]})
        if existing:
            print(f"ℹ️  Doctor {doctor_data['email']} already exists")
            continue
        
        # Create user account
        user_doc = {
            "name": doctor_data["name"],
            "email": doctor_data["email"],
            "password": hash_password(doctor_data["password"]),
            "phone": doctor_data["phone"],
            "role": "doctor",
            "created_at": datetime.utcnow().isoformat(),
        }
        user_result = await users_collection.insert_one(user_doc)
        user_id = str(user_result.inserted_id)
        
        # Create doctor profile
        doctor_doc = {
            "user_id": user_id,
            "name": doctor_data["name"],
            "email": doctor_data["email"],
            "specialization": doctor_data["specialization"],
            "qualification": doctor_data["qualification"],
            "experience": doctor_data["experience"],
            "phone": doctor_data["phone"],
            "bio": doctor_data["bio"],
            "available_days": doctor_data["available_days"],
            "available_slots": doctor_data["available_slots"],
            "consultation_fee": doctor_data["consultation_fee"],
            "created_at": datetime.utcnow().isoformat(),
        }
        await doctors_collection.insert_one(doctor_doc)
        print(f"✅ Doctor seeded: {doctor_data['email']} / {doctor_data['password']}")
    
    print("\n🏥 Database seeding complete!")
