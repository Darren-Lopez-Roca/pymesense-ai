from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class SaleBase(BaseModel):
    product_id: int
    sale_date: date
    quantity: int
    unit_price: float


class SaleCreate(SaleBase):
    pass


class SaleResponse(SaleBase):
    id: int
    user_id: int
    total_amount: float
    created_at: datetime

    class Config:
        from_attributes = True


class SalesSummary(BaseModel):
    total_sales: int
    total_revenue: float
    total_units: int
    average_sale: float
    period_start: date
    period_end: date


class UploadResult(BaseModel):
    total_rows: int
    imported_rows: int
    errors: list[str]
    warnings: list[str]
