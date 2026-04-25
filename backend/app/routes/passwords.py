from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, validator
from app.db.mongo import passwords_col
from app.services.crypto import encrypt, decrypt
from app.core.dependencies import get_current_user
from app.services.auth import verify_password
from bson import ObjectId
from bson.errors import InvalidId

router = APIRouter()

def get_object_id(entry_id: str) -> ObjectId:
    try:
        return ObjectId(entry_id)
    except (InvalidId, Exception):
        raise HTTPException(400, "ID de entrada inválido")


class PasswordEntry(BaseModel):
    site: str
    username: str
    password: str
    master_password: str

    @validator("site")
    def validate_site(cls, v):
        v = v.strip()
        if not v:
            raise ValueError("El sitio no puede estar vacío")
        if len(v) > 200:
            raise ValueError("Nombre de sitio demasiado largo")
        return v

    @validator("username")
    def validate_username(cls, v):
        v = v.strip()
        if not v:
            raise ValueError("El username no puede estar vacío")
        if len(v) > 200:
            raise ValueError("Username demasiado largo")
        return v

    @validator("password")
    def validate_password(cls, v):
        if not v:
            raise ValueError("La contraseña no puede estar vacía")
        if len(v) > 1000:
            raise ValueError("Contraseña demasiado larga")
        return v

    @validator("master_password")
    def validate_master(cls, v):
        if not v:
            raise ValueError("El master password es requerido")
        return v


class PasswordDecrypt(BaseModel):
    master_password: str


@router.get("/")
def list_passwords(current_user: dict = Depends(get_current_user)):
    entries = passwords_col.find({"user_id": str(current_user["_id"])})
    return [{"id": str(e["_id"]), "site": e["site"], "username": e["username"]} for e in entries]


@router.post("/")
def add_password(entry: PasswordEntry, current_user: dict = Depends(get_current_user)):
    if not verify_password(entry.master_password, current_user["master_hash"]):
        raise HTTPException(403, "Master password incorrecto")

    encrypted = encrypt(entry.password, entry.master_password)
    passwords_col.insert_one({
        "user_id": str(current_user["_id"]),
        "site": entry.site,
        "username": entry.username,
        **encrypted
    })
    return {"message": "Contraseña guardada"}


@router.post("/{entry_id}/reveal")
def reveal_password(entry_id: str, body: PasswordDecrypt, current_user: dict = Depends(get_current_user)):
    oid = get_object_id(entry_id)

    if not verify_password(body.master_password, current_user["master_hash"]):
        raise HTTPException(403, "Master password incorrecto")

    entry = passwords_col.find_one({"_id": oid, "user_id": str(current_user["_id"])})
    if not entry:
        raise HTTPException(404, "Entrada no encontrada")

    try:
        decrypted = decrypt(entry, body.master_password)
    except Exception:
        raise HTTPException(500, "Error al descifrar. El master password podría ser incorrecto.")

    return {"password": decrypted}


@router.delete("/{entry_id}")
def delete_password(entry_id: str, current_user: dict = Depends(get_current_user)):
    oid = get_object_id(entry_id)
    result = passwords_col.delete_one({"_id": oid, "user_id": str(current_user["_id"])})
    if result.deleted_count == 0:
        raise HTTPException(404, "Entrada no encontrada")
    return {"message": "Eliminada"}
