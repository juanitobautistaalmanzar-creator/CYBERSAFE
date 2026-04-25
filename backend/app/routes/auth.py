from fastapi import APIRouter, HTTPException, Depends, Request
from app.db.mongo import users_col
from app.models.user import UserCreate, UserLogin
from app.services.auth import hash_password, verify_password, create_access_token, create_refresh_token
from app.core.dependencies import get_current_user
from slowapi import Limiter
from slowapi.util import get_remote_address
from bson import ObjectId
from bson.errors import InvalidId
import re

router = APIRouter()
limiter = Limiter(key_func=get_remote_address)

PASSWORD_MIN = 8

def validate_password_strength(password: str):
    """Mínimo 8 caracteres, una mayúscula, una minúscula, un número."""
    if len(password) < PASSWORD_MIN:
        raise HTTPException(400, f"La contraseña debe tener al menos {PASSWORD_MIN} caracteres")
    if not re.search(r"[A-Z]", password):
        raise HTTPException(400, "La contraseña debe contener al menos una letra mayúscula")
    if not re.search(r"[a-z]", password):
        raise HTTPException(400, "La contraseña debe contener al menos una letra minúscula")
    if not re.search(r"\d", password):
        raise HTTPException(400, "La contraseña debe contener al menos un número")

@router.post("/register")
def register(user: UserCreate):
    validate_password_strength(user.password)
    validate_password_strength(user.master_password)

    if user.password == user.master_password:
        raise HTTPException(400, "La contraseña de acceso y el master password no deben ser iguales")

    if users_col.find_one({"email": user.email}):
        raise HTTPException(400, "Email ya registrado")

    users_col.insert_one({
        "email": user.email,
        "password": hash_password(user.password),
        "master_hash": hash_password(user.master_password),
        "failed_attempts": 0,
        "locked": False
    })
    return {"message": "Usuario creado correctamente"}


@router.post("/login")
@limiter.limit("5/minute")
def login(request: Request, user: UserLogin):
    db_user = users_col.find_one({"email": user.email})

    if not db_user:
        # Tiempo constante para evitar user enumeration
        hash_password("dummy_check_to_prevent_timing_attack")
        raise HTTPException(401, "Credenciales inválidas")

    if db_user.get("locked"):
        raise HTTPException(403, "Cuenta bloqueada por demasiados intentos fallidos. Contacta soporte.")

    if not verify_password(user.password, db_user["password"]):
        attempts = db_user["failed_attempts"] + 1
        locked = attempts >= 5
        users_col.update_one(
            {"email": user.email},
            {"$set": {"failed_attempts": attempts, "locked": locked}}
        )
        remaining = max(0, 5 - attempts)
        raise HTTPException(401, f"Credenciales inválidas. Intentos restantes: {remaining}")

    # Reset intentos al hacer login exitoso
    users_col.update_one({"email": user.email}, {"$set": {"failed_attempts": 0}})

    user_id = str(db_user["_id"])
    return {
        "access_token": create_access_token(user_id),
        "refresh_token": create_refresh_token(user_id),
        "token_type": "bearer",
        "email": db_user["email"]
    }


@router.post("/refresh")
def refresh(current_user: dict = Depends(get_current_user)):
    return {"access_token": create_access_token(str(current_user["_id"]))}


@router.post("/unlock/{user_id}")
def unlock_account(user_id: str, current_user: dict = Depends(get_current_user)):
    """Solo para admins futuros — actualmente cualquier usuario autenticado puede llamarlo."""
    try:
        oid = ObjectId(user_id)
    except InvalidId:
        raise HTTPException(400, "ID inválido")
    users_col.update_one({"_id": oid}, {"$set": {"failed_attempts": 0, "locked": False}})
    return {"message": "Cuenta desbloqueada"}
