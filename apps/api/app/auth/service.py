# app/auth/service.py

from datetime import timedelta, datetime, timezone
from typing import Optional, Tuple
from jose import jwt, JWTError

from .model import User

JWT_SECRET = "change-me"
ALGO = "HS256"
ACCESS_TTL = 600              # 10 min
REFRESH_TTL = 7 * 24 * 3600   # 7 jours

# Démo : utilisateurs en clair (ok pour maquette)
USERS = {
    "demo@conformeo.fr": {
        "id": 1,
        "email": "demo@conformeo.fr",
        "role": "admin",
        "password": "demo123",
    },
}

def _now() -> datetime:
    return datetime.now(timezone.utc)

def _create_token(sub: str, uid: int, role: str, scope: str, ttl: int) -> str:
    now = _now()
    exp = now + timedelta(seconds=ttl)
    payload = {
        "sub": sub,
        "uid": uid,
        "role": role,
        "scope": scope,
        "iat": int(now.timestamp()),
        "exp": int(exp.timestamp()),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=ALGO)

def authenticate(username: str, password: str) -> Optional[dict]:
    """
    Vérifie l'utilisateur, émet access + refresh, renvoie le payload attendu par LoginResponse.
    """
    user = USERS.get(username)
    if not user or user["password"] != password:
        return None

    access = _create_token(user["email"], user["id"], user["role"], "access", ACCESS_TTL)
    refresh = _create_token(user["email"], user["id"], user["role"], "refresh", REFRESH_TTL)

    # username lisible pour l'UI : partie avant @, à défaut l'email
    ui_username = user["email"].split("@")[0] if "@" in user["email"] else user["email"]

    return {
        "access_token": access,
        "refresh_token": refresh,
        "expires_in": ACCESS_TTL,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "role": user["role"],
            "username": ui_username,
        },
    }

def decode_access_token(token: str) -> dict:
    payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGO])
    if payload.get("scope") != "access":
        raise JWTError("invalid scope")
    return payload

def decode_refresh_token(token: str) -> dict:
    payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGO])
    if payload.get("scope") != "refresh":
        raise JWTError("invalid scope")
    return payload

def issue_access_token_from_refresh(refresh_token: str) -> Tuple[str, int]:
    """
    Vérifie le refresh et émet un *nouvel* access_token (+ TTL).
    Utilisé par /auth/refresh.
    """
    payload = decode_refresh_token(refresh_token)
    access = _create_token(
        sub=payload["sub"],
        uid=payload["uid"],
        role=payload["role"],
        scope="access",
        ttl=ACCESS_TTL,
    )
    return access, ACCESS_TTL

def get_user_by_token(token: str) -> Optional[User]:
    """
    Accepte access *ou* refresh pour retrouver l'utilisateur (utile pour /me).
    """
    payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGO])
    email = payload.get("sub")
    u = USERS.get(email)
    if not u:
        return None
    username = email.split("@")[0] if "@" in email else email
    return User(id=u["id"], email=u["email"], role=u["role"], username=username)

def revoke(token: str) -> bool:
    # No-op démo (pas de blacklist). À brancher sur Redis/DB si besoin.
    return True
