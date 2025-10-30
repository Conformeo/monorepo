from fastapi import Depends, HTTPException, status, Header
from typing import Optional, Literal
from .model import User, Role
from .service import decode_access_token

def get_current_user(authorization: Optional[str] = Header(None, alias="Authorization")) -> User:
    # Attend "Bearer <access_token>"
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")

    token = authorization.split(" ", 1)[1].strip()
    try:
        data = decode_access_token(token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    if data.get("scope") != "access":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Access token required")

    return User(
        id=data.get("uid"),
        email=data.get("sub"),
        role=data.get("role"),  # "operator" | "admin"
    )

def require_role(required: Role):
    order: dict[Role, int] = {"operator": 1, "admin": 2}
    def _dep(user: User = Depends(get_current_user)) -> User:
        if order[user.role] < order[required]:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient role")
        return user
    return _dep
