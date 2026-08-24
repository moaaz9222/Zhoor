from pydantic import BaseModel
from typing import Union
from uuid import UUID

class UserRegister(BaseModel):
    email: str
    password: str
    role: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: Union[UUID, str]
    email: str
    role: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
