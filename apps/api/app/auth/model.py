from __future__ import annotations
from typing import Literal
from pydantic import BaseModel

Role = Literal["operator", "admin"]

class User(BaseModel):
    id: int
    email: str
    role: Role
    username: str | None = None

class LoginRequest(BaseModel):
    username: str
    password: str

class RefreshRequest(BaseModel):
    refresh_token: str

class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    expires_in: int
    user: User

# ⭐️ Manquant jusqu’ici
class RefreshResponse(BaseModel):
    access_token: str
    expires_in: int
