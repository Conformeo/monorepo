from fastapi import APIRouter, Depends, HTTPException, status, Header
from typing import Optional

from .model import (
    LoginRequest, LoginResponse,
    RefreshRequest, RefreshResponse,
    User
)
from .service import (
    authenticate, get_user_by_token, revoke,
    issue_access_token_from_refresh, decode_access_token, decode_refresh_token
)
from .deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    data = authenticate(payload.username, payload.password)
    if not data:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bad credentials")
    return data

@router.post("/refresh", response_model=RefreshResponse)
def refresh(payload: RefreshRequest):
    # (optionnel) vérifie que le refresh est bien un refresh
    try:
        decode_refresh_token(payload.refresh_token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    access, ttl = issue_access_token_from_refresh(payload.refresh_token)
    return RefreshResponse(access_token=access, expires_in=ttl)

@router.get("/me", response_model=User)
def me(user: User = Depends(get_current_user)):
    return user

@router.post("/logout")
def logout(user: User = Depends(get_current_user), authorization: Optional[str] = Header(None)):
    token = ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
    revoke(token)
    return {"ok": True}
