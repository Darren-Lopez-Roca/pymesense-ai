from pydantic import BaseModel
from datetime import date
from typing import Optional


class DashboardStats(BaseModel):
    total_products: int
    total_sales: float
    total_units_sold: int
    products_low_stock: int
    products_critical_stock: int
    active_recommendations: int


class SalesTrend(BaseModel):
    date: date
    total_sales: float
    total_units: int


class TopProduct(BaseModel):
    product_id: int
    product_name: str
    total_revenue: float
    total_units: int
    percentage: float


class StockAlert(BaseModel):
    product_id: int
    product_name: str
    current_stock: int
    min_stock: int
    days_until_stockout: Optional[int] = None
    severity: str  # low, medium, high, critical


class DashboardData(BaseModel):
    stats: DashboardStats
    sales_trend: list[SalesTrend]
    top_products: list[TopProduct]
    stock_alerts: list[StockAlert]
    recent_recommendations: list
