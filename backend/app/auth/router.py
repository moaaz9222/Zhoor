from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.auth.models import UserRegister, UserLogin, UserResponse, TokenResponse
from app.auth.utils import hash_password, verify_password, create_access_token, get_current_user
from app.db.session import get_db
from app.db.models import User, RoleEnum

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

@router.post("/register", response_model=TokenResponse)
async def register(user: UserRegister, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).filter(User.email == user.email.strip().lower()))
    if result.scalars().first():
        raise HTTPException(status_code=400, detail="Email is already registered")
    
    # Map role string safely
    role_str = user.role.strip().lower()
    try:
        role_enum = RoleEnum(role_str)
    except ValueError:
        role_enum = RoleEnum.municipality

    new_user = User(
        email=user.email.strip().lower(),
        hashed_password=hash_password(user.password),
        role=role_enum
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    token = create_access_token({"sub": str(new_user.id)})
    return {"access_token": token, "token_type": "bearer"}

@router.post("/login", response_model=TokenResponse)
async def login(user: UserLogin, db: AsyncSession = Depends(get_db)):
    clean_email = user.email.strip().lower()
    result = await db.execute(select(User).filter(User.email == clean_email))
    db_user = result.scalars().first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token({"sub": str(db_user.id)})
    return {"access_token": token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).filter(User.id == current_user["id"]))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user.id, "email": user.email, "role": user.role.value if hasattr(user.role, 'value') else str(user.role)}
