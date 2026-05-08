from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ProductBase(BaseModel):
    name: str
    sku: Optional[str] = None
    category: Optional[str] = None
    current_stock: int = 0
    min_stock: int = 0
    unit_price: float = 0.0
    unit_cost: float = 0.0


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    category: Optional[str] = None
    current_stock: Optional[int] = None
    min_stock: Optional[int] = None
    unit_price: Optional[float] = None
    unit_cost: Optional[float] = None
    is_active: Optional[bool] = None


class ProductResponse(ProductBase):
    id: int
    user_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ProductWithStats(ProductResponse):
    total_sales: int = 0
    total_revenue: float = 0.0
    stock_status: str = "normal"  # low, critical, normal, overstocked
