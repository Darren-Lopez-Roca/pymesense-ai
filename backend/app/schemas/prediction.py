from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class PredictionBase(BaseModel):
    product_id: int
    prediction_date: date
    predicted_quantity: float
    confidence_score: Optional[float] = None
    model_used: Optional[str] = None


class PredictionCreate(PredictionBase):
    pass


class PredictionResponse(PredictionBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PredictionRequest(BaseModel):
    product_id: Optional[int] = None
    days_ahead: int = 30


class PredictionSummary(BaseModel):
    product_id: int
    product_name: str
    predictions: list[PredictionResponse]
    total_predicted: float
    average_daily: float
    trend: str  # increasing, decreasing, stable
