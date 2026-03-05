import os
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb+srv://root:root@cluster0.d8ujiaw.mongodb.net/?appName=Cluster0")
DATABASE_NAME = os.getenv("DATABASE_NAME", "hospital_management")

JWT_SECRET = os.getenv("JWT_SECRET", "hospital-super-secret-key-2024-xyz")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
