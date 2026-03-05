# 🏥 Smart Hospital Appointment Management System

A full-stack hospital appointment management system with **three role-based portals** (Patient, Doctor, Admin), JWT authentication, AI-powered chatbot, and MongoDB storage.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|----------- |
| **Frontend** | React 19 + Vite, React Router v7, Axios, React Icons |
| **Backend** | Python FastAPI, Motor (async MongoDB driver), Pydantic v2 |
| **Database** | MongoDB Atlas |
| **Authentication** | JWT (python-jose) + bcrypt password hashing |
| **AI Chatbot** | Google Gemini 2.0 Flash Lite + FAQ engine |

---

## 📁 Project Structure

```
Hospital Management/
├── README.md
├── backend/
│   ├── .env                    # Environment variables
│   ├── requirements.txt        # Python dependencies
│   ├── config.py               # App configuration
│   ├── database.py             # MongoDB connection
│   ├── models.py               # Pydantic schemas
│   ├── auth.py                 # JWT & role-based auth
│   ├── seed.py                 # Auto-seeds admin & doctors
│   ├── main.py                 # FastAPI entry point
│   └── routes/
│       ├── auth_routes.py      # Signup & Login
│       ├── patient_routes.py   # Doctor listing, booking, history
│       ├── doctor_routes.py    # View & update appointments
│       ├── admin_routes.py     # Full CRUD management
│       └── chat_routes.py      # AI Chatbot (Gemini + FAQ)
│
└── frontend/
    ├── package.json
    └── src/
        ├── api.js              # Axios instance with JWT interceptor
        ├── App.jsx             # React Router with protected routes
        ├── index.css           # Design system (dark medical theme)
        ├── main.jsx            # App entry point
        ├── context/
        │   └── AuthContext.jsx # Auth state management
        ├── components/
        │   ├── Navbar.jsx      # Role-aware navigation bar
        │   └── ProtectedRoute.jsx # Route guard by role
        └── pages/
            ├── Login.jsx
            ├── Signup.jsx
            ├── patient/        # PatientDashboard, BrowseDoctors,
            │                   # BookAppointment, MyAppointments, Chatbot
            ├── doctor/         # DoctorDashboard, DoctorAppointments
            └── admin/          # AdminDashboard, ManageAppointments,
                                # ManageDoctors, ManagePatients
```

---

## 🚀 Setup & Run

### Prerequisites

- **Python 3.9+**
- **Node.js 18+** and **npm**
- **MongoDB Atlas** account (connection string already configured)

### 1. Backend Setup

```bash
cd backend

# (Optional) Create virtual environment
python3 -m venv venv
source venv/bin/activate   # macOS/Linux
# venv\Scripts\activate    # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
# Edit .env file and add your Gemini API key:
#   GEMINI_API_KEY=your_api_key_here
# Get a free key at: https://aistudio.google.com/apikey

# Start the server
python3 main.py
```

> Backend runs at **http://localhost:8000**
> API docs at **http://localhost:8000/docs**
> On first run, it auto-seeds the admin account and 6 doctor accounts.

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

> Frontend runs at **http://localhost:5173**

---

## 🔐 Login Credentials

### Admin

| Email | Password |
|-------|----------|
| admin@hospital.com | admin123 |

### Doctors

| Email | Password | Specialization |
|-------|----------|---------------|
| dr.smith@hospital.com | doctor123 | Cardiology |
| dr.jones@hospital.com | doctor123 | Dermatology |
| dr.patel@hospital.com | doctor123 | Pediatrics |
| dr.wilson@hospital.com | doctor123 | Orthopedics |
| dr.chen@hospital.com | doctor123 | Neurology |
| dr.garcia@hospital.com | doctor123 | General Medicine |

### Patient

> Register a new patient account via the **Sign Up** page.

---

## ✨ Features

### 🧑‍🦰 Patient Portal (`/patient`)
- **Dashboard** — Appointment stats & quick action links
- **Browse Doctors** — View all doctors, filter by specialization
- **Book Appointment** — Step-by-step flow: Specialization → Doctor → Date → Time Slot
- **My Appointments** — View booking history, filter by status, cancel pending appointments
- **AI Chatbot** — Floating chat widget with:
  - Hospital FAQs (timings, parking, insurance, etc.)
  - Live doctor availability checks
  - General health Q&A powered by Google Gemini AI

### 🩺 Doctor Portal (`/doctor`)
- **Dashboard** — Stats overview (upcoming, completed, no-show)
- **Appointments** — View all patient appointments, update status:
  - ✅ Confirm pending appointments
  - ✔️ Mark as completed
  - ❌ Mark as no-show

### 🔧 Admin Portal (`/admin`)
- **Dashboard** — System-wide statistics (patients, doctors, appointments)
- **Manage Appointments** — Confirm, reschedule, cancel, reassign doctor, delete
- **Manage Doctors** — Add new doctors, edit profiles & availability, remove doctors
- **Manage Patients** — View all registered patients

---

## 🤖 Chatbot Architecture

The chatbot uses a 3-tier response system:

1. **Doctor Availability** — Real-time lookup from MongoDB (e.g., "Is Dr. Smith available?")
2. **FAQ Engine** — Keyword matching for hospital-specific queries (timings, insurance, pharmacy, etc.)
3. **Gemini AI** — For general health questions, wellness tips, and anything the FAQ doesn't cover

> Without a Gemini API key, the chatbot still works in FAQ + availability mode.

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new patient |
| POST | `/api/auth/login` | Login (returns JWT) |

### Patient Routes (role: `patient`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors` | List doctors (filter: `?specialization=`) |
| GET | `/api/specializations` | List all specializations |
| GET | `/api/doctors/:id/available-slots` | Get available slots (`?date=YYYY-MM-DD`) |
| POST | `/api/appointments` | Book appointment |
| GET | `/api/appointments/my` | My appointments |
| PUT | `/api/appointments/:id/cancel` | Cancel appointment |
| POST | `/api/chat` | Chatbot message |

### Doctor Routes (role: `doctor`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctor/appointments` | My appointments |
| GET | `/api/doctor/profile` | My profile |
| PUT | `/api/doctor/appointments/:id/status` | Update appointment status |

### Admin Routes (role: `admin`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | System stats |
| GET | `/api/admin/appointments` | All appointments |
| PUT | `/api/admin/appointments/:id` | Update appointment |
| DELETE | `/api/admin/appointments/:id` | Delete appointment |
| GET | `/api/admin/doctors` | All doctors |
| POST | `/api/admin/doctors` | Add doctor |
| PUT | `/api/admin/doctors/:id` | Update doctor |
| DELETE | `/api/admin/doctors/:id` | Remove doctor |
| GET | `/api/admin/patients` | All patients |

---

## 🔒 Authentication Flow

1. User signs up or logs in → Backend returns a **JWT** containing `user_id`, `role`, `name`
2. Frontend stores the token in `localStorage`
3. Every API request includes the token in `Authorization: Bearer <token>` header
4. Backend validates the token and checks the user's role before granting access
5. Protected routes on the frontend redirect unauthorized users to their own portal

---

## 🎨 Design

- **Dark medical theme** with gradient accents
- **Glassmorphism** navbar with backdrop blur
- **Responsive** — works on desktop, tablet, and mobile
- **Micro-animations** — hover effects, slide-in transitions, typing indicators
- **Custom scrollbars** and premium card layouts

---

## 📌 Environment Variables (`.env`)

```env
MONGODB_URL=mongodb+srv://root:root@cluster0.d8ujiaw.mongodb.net/?appName=Cluster0
DATABASE_NAME=hospital_management
JWT_SECRET=hospital-super-secret-key-2024-xyz
GEMINI_API_KEY=your_gemini_api_key_here
```

Get a free Gemini API key at: https://aistudio.google.com/apikey
