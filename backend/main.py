from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from seed import seed_database

from routes.auth_routes import router as auth_router
from routes.patient_routes import router as patient_router
from routes.doctor_routes import router as doctor_router
from routes.admin_routes import router as admin_router
from routes.chat_routes import router as chat_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: seed the database
    print("🚀 Starting Hospital Management API...")
    await seed_database()
    yield
    # Shutdown
    print("👋 Shutting down Hospital Management API...")


app = FastAPI(
    title="Smart Hospital Management API",
    description="Backend API for Hospital Appointment Management System",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth_router)
app.include_router(patient_router)
app.include_router(doctor_router)
app.include_router(admin_router)
app.include_router(chat_router)


@app.get("/")
async def root():
    return {
        "message": "🏥 Smart Hospital Management API",
        "version": "1.0.0",
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
