from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from typing import Optional

from ..core.database import get_db
from ..models.user import User
from ..models.product import Product
from ..models.sale import Sale
from ..models.recommendation import Recommendation
from ..schemas.recommendation import RecommendationResponse, RecommendationUpdate
from ..services.recommendation_service import RecommendationService
from ..services.prediction_service import PredictionService
from .deps import get_current_user

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.post("/generate")
async def generate_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate recommendations based on current data."""
    # Get all active products
    products = db.query(Product).filter(
        Product.user_id == current_user.id,
        Product.is_active == True
    ).all()

    if not products:
        return {"recommendations": [], "message": "No products found"}

    # Calculate sales statistics for each product
    sales_data = {}
    today = datetime.now().date()

    for product in products:
        # Get sales for last 30 days
        recent_sales = db.query(
            func.sum(Sale.quantity).label("total_qty"),
            func.max(Sale.sale_date).label("last_sale")
        ).filter(
            Sale.product_id == product.id,
            Sale.sale_date >= today - timedelta(days=30)
        ).first()

        total_qty = recent_sales.total_qty or 0
        avg_daily = total_qty / 30

        # Days since last sale
        last_sale_date = recent_sales.last_sale
        days_since_last = (today - last_sale_date).days if last_sale_date else 999

        # Get all sales for trend calculation
        all_sales = db.query(Sale).filter(
            Sale.product_id == product.id
        ).all()

        if all_sales:
            import pandas as pd
            df = pd.DataFrame([
                {"sale_date": s.sale_date, "quantity": s.quantity}
                for s in all_sales
            ])
            trend = PredictionService.calculate_trend(df)
        else:
            trend = "insufficient_data"

        sales_data[product.id] = {
            "avg_daily_sales": avg_daily,
            "days_since_last_sale": days_since_last,
            "trend": trend
        }

    # Generate recommendations
    service = RecommendationService()
    products_data = [
        {
            "id": p.id,
            "name": p.name,
            "current_stock": p.current_stock,
            "min_stock": p.min_stock,
            "unit_price": p.unit_price,
            "unit_cost": p.unit_cost
        }
        for p in products
    ]

    recommendations = service.generate_all_recommendations(products_data, sales_data)

    # Save recommendations to database
    saved = []
    for rec in recommendations:
        recommendation = Recommendation(
            user_id=current_user.id,
            product_id=rec.get("product_id"),
            recommendation_type=rec["recommendation_type"],
            priority=rec["priority"],
            title=rec["title"],
            description=rec.get("description")
        )
        db.add(recommendation)
        saved.append(recommendation)

    db.commit()

    return {
        "generated": len(saved),
        "recommendations": recommendations
    }


@router.get("/", response_model=list[RecommendationResponse])
async def get_recommendations(
    priority: Optional[str] = None,
    recommendation_type: Optional[str] = None,
    unread_only: bool = False,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get recommendations."""
    query = db.query(Recommendation).filter(
        Recommendation.user_id == current_user.id
    )

    if priority:
        query = query.filter(Recommendation.priority == priority)
    if recommendation_type:
        query = query.filter(Recommendation.recommendation_type == recommendation_type)
    if unread_only:
        query = query.filter(Recommendation.is_read.is_(None))

    recommendations = query.order_by(
        Recommendation.created_at.desc()
    ).limit(limit).all()

    return recommendations


@router.get("/summary")
async def get_recommendations_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get recommendations summary by priority and type."""
    # By priority
    by_priority = db.query(
        Recommendation.priority,
        func.count(Recommendation.id).label("count")
    ).filter(
        Recommendation.user_id == current_user.id,
        Recommendation.is_actioned.is_(None)
    ).group_by(Recommendation.priority).all()

    # By type
    by_type = db.query(
        Recommendation.recommendation_type,
        func.count(Recommendation.id).label("count")
    ).filter(
        Recommendation.user_id == current_user.id,
        Recommendation.is_actioned.is_(None)
    ).group_by(Recommendation.recommendation_type).all()

    return {
        "by_priority": {r.priority: r.count for r in by_priority},
        "by_type": {r.recommendation_type: r.count for r in by_type},
        "total_unactioned": sum(r.count for r in by_priority)
    }


@router.put("/{recommendation_id}", response_model=RecommendationResponse)
async def update_recommendation(
    recommendation_id: int,
    update_data: RecommendationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark recommendation as read or actioned."""
    recommendation = db.query(Recommendation).filter(
        Recommendation.id == recommendation_id,
        Recommendation.user_id == current_user.id
    ).first()

    if not recommendation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recommendation not found"
        )

    if update_data.is_read:
        recommendation.is_read = datetime.utcnow()
    if update_data.is_actioned:
        recommendation.is_actioned = datetime.utcnow()

    db.commit()
    db.refresh(recommendation)

    return recommendation


@router.delete("/clear")
async def clear_old_recommendations(
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Clear recommendations older than N days."""
    cutoff = datetime.utcnow() - timedelta(days=days)

    deleted = db.query(Recommendation).filter(
        Recommendation.user_id == current_user.id,
        Recommendation.created_at < cutoff
    ).delete()

    db.commit()

    return {"deleted": deleted}
