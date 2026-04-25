from pymongo import MongoClient
from app.config import settings

client = MongoClient(settings.MONGO_URI)
db = client["password_manager"]

users_col     = db["users"]
passwords_col = db["passwords"]
logs_col      = db["scan_logs"]