
from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User

from app.schemas.auth import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
)

from app.core.dependencies import get_current_user

from app.services.auth_service import (
    register_user,
    authenticate_user,
)

from app.services.audit_service import create_audit_log


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


# --------------------------------------------------
# REGISTER USER
# --------------------------------------------------

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    user_data: UserRegister,
    request: Request,
    db: Session = Depends(get_db),
):
    user = register_user(
        db,
        user_data,
    )

    create_audit_log(
        db=db,
        user_id=user.id,
        action="REGISTER",
        resource_type="USER",
        resource_id=user.id,
        description=f"User {user.email} registered successfully",
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return user


# --------------------------------------------------
# LOGIN USER
# --------------------------------------------------

@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    login_data: UserLogin,
    request: Request,
    db: Session = Depends(get_db),
):
    user, access_token = authenticate_user(
        db,
        str(login_data.email),
        login_data.password,
    )

    create_audit_log(
        db=db,
        user_id=user.id,
        action="LOGIN",
        resource_type="USER",
        resource_id=user.id,
        description=f"User {user.email} logged in successfully",
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )


# --------------------------------------------------
# GET CURRENT USER PROFILE
# --------------------------------------------------

@router.get(
    "/me",
    response_model=UserResponse,
)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    return current_user


# --------------------------------------------------
# LOGOUT USER
# --------------------------------------------------

@router.post("/logout")
def logout(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    create_audit_log(
        db=db,
        user_id=current_user.id,
        action="LOGOUT",
        resource_type="USER",
        resource_id=current_user.id,
        description=f"User {current_user.email} logged out",
        ip_address=request.client.host if request.client else None,
    )

    db.commit()

    return {
        "message": "Logout successful. Please discard your access token."
    }
