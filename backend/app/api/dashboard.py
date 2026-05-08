from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, timedelta

from ..core.database import get_db
from ..models.user import User
from ..models.product import Product
from ..models.sale import Sale
from ..models.recommendation import Recommendation
from ..schemas.dashboard import DashboardStats, DashboardData, SalesTrend, TopProduct, StockAlert
from .deps import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get main dashboard statistics."""
    # Total products
    total_products = db.query(func.count(Product.id)).filter(
        Product.user_id == current_user.id,
        Product.is_active == True
    ).scalar()

    # Total sales (last 30 days)
    start_date = date.today() - timedelta(days=30)
    sales_stats = db.query(
        func.sum(Sale.total_amount).label("total"),
        func.sum(Sale.quantity).label("units")
    ).filter(
        Sale.user_id == current_user.id,
        Sale.sale_date >= start_date
    ).first()

    # Products with low stock
    products_low = db.query(func.count(Product.id)).filter(
        Product.user_id == current_user.id,
        Product.is_active == True,
        Product.current_stock <= Product.min_stock,
        Product.current_stock > 0
    ).scalar()

    # Products with critical stock (0 or below)
    products_critical = db.query(func.count(Product.id)).filter(
        Product.user_id == current_user.id,
        Product.is_active == True,
        Product.current_stock <= 0
    ).scalar()

    # Active recommendations
    active_recommendations = db.query(func.count(Recommendation.id)).filter(
        Recommendation.user_id == current_user.id,
        Recommendation.is_actioned.is_(None)
    ).scalar()

    return DashboardStats(
        total_products=total_products or 0,
        total_sales=sales_stats.total or 0.0,
        total_units_sold=sales_stats.units or 0,
        products_low_stock=products_low or 0,
        products_critical_stock=products_critical or 0,
        active_recommendations=active_recommendations or 0
    )


@router.get("/sales-trend")
async def get_sales_trend(
    days: int = Query(30, ge=7, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get daily sales trend for chart."""
    start_date = date.today() - timedelta(days=days)

    daily_sales = db.query(
        Sale.sale_date,
        func.sum(Sale.total_amount).label("total_sales"),
        func.sum(Sale.quantity).label("total_units")
    ).filter(
        Sale.user_id == current_user.id,
        Sale.sale_date >= start_date
    ).group_by(Sale.sale_date).order_by(Sale.sale_date).all()

    return [
        SalesTrend(
            date=row.sale_date,
            total_sales=row.total_sales or 0,
            total_units=row.total_units or 0
        )
        for row in daily_sales
    ]


@router.get("/top-products")
async def get_top_products(
    limit: int = Query(10, ge=1, le=50),
    days: int = Query(30, ge=7, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get top selling products."""
    start_date = date.today() - timedelta(days=days)

    # Get total revenue for percentage calculation
    total_revenue = db.query(func.sum(Sale.total_amount)).filter(
        Sale.user_id == current_user.id,
        Sale.sale_date >= start_date
    ).scalar() or 1

    top_products = db.query(
        Product.id,
        Product.name,
        func.sum(Sale.total_amount).label("total_revenue"),
        func.sum(Sale.quantity).label("total_units")
    ).join(Sale).filter(
        Sale.user_id == current_user.id,
        Sale.sale_date >= start_date
    ).group_by(Product.id, Product.name).order_by(
        func.sum(Sale.total_amount).desc()
    ).limit(limit).all()

    return [
        TopProduct(
            product_id=row.id,
            product_name=row.name,
            total_revenue=row.total_revenue or 0,
            total_units=row.total_units or 0,
            percentage=round((row.total_revenue or 0) / total_revenue * 100, 1)
        )
        for row in top_products
    ]


@router.get("/stock-alerts")
async def get_stock_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get products with stock alerts."""
    # Get products with low or critical stock
    products = db.query(Product).filter(
        Product.user_id == current_user.id,
        Product.is_active == True,
        Product.current_stock <= Product.min_stock * 1.5
    ).all()

    alerts = []
    for product in products:
        # Calculate average daily sales
        avg_daily = db.query(
            func.avg(Sale.quantity)
        ).filter(
            Sale.product_id == product.id,
            Sale.sale_date >= date.today() - timedelta(days=30)
        ).scalar() or 0

        days_until_stockout = None
        if avg_daily > 0:
            days_until_stockout = int(product.current_stock / avg_daily)

        if product.current_stock <= 0:
            severity = "critical"
        elif product.current_stock <= product.min_stock:
            severity = "high"
        elif product.current_stock <= product.min_stock * 1.2:
            severity = "medium"
        else:
            severity = "low"

        alerts.append(StockAlert(
            product_id=product.id,
            product_name=product.name,
            current_stock=product.current_stock,
            min_stock=product.min_stock,
            days_until_stockout=days_until_stockout,
            severity=severity
        ))

    # Sort by severity
    severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    alerts.sort(key=lambda x: severity_order.get(x.severity, 4))

    return alerts


@router.get("/", response_model=DashboardData)
async def get_full_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get complete dashboard data."""
    # This would normally call the other endpoints
    # For simplicity, returning a combined response
    stats = await get_dashboard_stats(db, current_user)
    sales_trend = await get_sales_trend(days=30, db=db, current_user=current_user)
    top_products = await get_top_products(limit=5, days=30, db=db, current_user=current_user)
    stock_alerts = await get_stock_alerts(db, current_user)

    # Get recent recommendations
    recent_recs = db.query(Recommendation).filter(
        Recommendation.user_id == current_user.id,
        Recommendation.is_actioned.is_(None)
    ).order_by(Recommendation.created_at.desc()).limit(5).all()

    return DashboardData(
        stats=stats,
        sales_trend=sales_trend,
        top_products=top_products,
        stock_alerts=stock_alerts,
        recent_recommendations=[
            {
                "id": r.id,
                "title": r.title,
                "priority": r.priority,
                "type": r.recommendation_type
            }
            for r in recent_recs
        ]
    )
