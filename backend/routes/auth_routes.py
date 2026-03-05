from fastapi import APIRouter, HTTPException, status
from models import UserSignup, UserLogin, TokenResponse
from auth import hash_password, verify_password, create_access_token
from database import users_collection
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/signup", response_model=TokenResponse)
async def signup(user_data: UserSignup):
    # Check if user already exists
    existing = await users_collection.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create user
    user_doc = {
        "name": user_data.name,
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "phone": user_data.phone,
        "role": "patient",
        "created_at": datetime.utcnow().isoformat(),
    }
    
    result = await users_collection.insert_one(user_doc)
    user_id = str(result.inserted_id)
    
    # Generate token
    token = create_access_token({
        "user_id": user_id,
        "email": user_data.email,
        "role": "patient",
        "name": user_data.name,
    })
    
    return TokenResponse(
        access_token=token,
        role="patient",
        name=user_data.name,
        user_id=user_id,
    )


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await users_collection.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not verify_password(credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    user_id = str(user["_id"])
    token = create_access_token({
        "user_id": user_id,
        "email": user["email"],
        "role": user["role"],
        "name": user["name"],
    })
    
    return TokenResponse(
        access_token=token,
        role=user["role"],
        name=user["name"],
        user_id=user_id,
    )
