from pydantic import BaseModel, EmailStr, validator

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    master_password: str

    @validator("email")
    def email_lowercase(cls, v):
        return v.lower().strip()

    @validator("password", "master_password")
    def no_whitespace_only(cls, v):
        if not v or not v.strip():
            raise ValueError("No puede estar vacío")
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

    @validator("email")
    def email_lowercase(cls, v):
        return v.lower().strip()
