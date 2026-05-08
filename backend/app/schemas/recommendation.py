from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class RecommendationBase(BaseModel):
    product_id: Optional[int] = None
    recommendation_type: str
    priority: str = "medium"
    title: str
    description: Optional[str] = None


class RecommendationCreate(RecommendationBase):
    pass


class RecommendationResponse(RecommendationBase):
    id: int
    user_id: int
    is_read: Optional[datetime] = None
    is_actioned: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class RecommendationUpdate(BaseModel):
    is_read: Optional[bool] = None
    is_actioned: Optional[bool] = None
