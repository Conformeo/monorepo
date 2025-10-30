from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional
import jwt

JWT_SECRET = "CHANGE_ME_DEV_ONLY"
ALGO = "HS256"
ACCESS_TTL = timedelta(minutes=2)    # court pour démo
REFRESH_TTL = timedelta(days=7)

def _encode(payload: Dict[str, Any], ttl: timedelta) -> str:
    now = datetime.now(timezone.utc)
    to_encode = payload.copy()
    to_encode.update({"iat": int(now.timestamp()), "exp": int((now + ttl).timestamp())})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=ALGO)

def create_access_token(sub: str, roles: list[str]) -> str:
    return _encode({"sub": sub, "scope": "access", "roles": roles}, ACCESS_TTL)

def create_refresh_token(sub: str, roles: list[str]) -> str:
    return _encode({"sub": sub, "scope": "refresh", "roles": roles}, REFRESH_TTL)

def decode_token(token: str) -> Dict[str, Any]:
    return jwt.decode(token, JWT_SECRET, algorithms=[ALGO])
