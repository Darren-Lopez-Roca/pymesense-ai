from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, timedelta
from typing import Optional
import pandas as pd

from ..core.database import get_db
from ..models.user import User
from ..models.product import Product
from ..models.sale import Sale
from ..models.prediction import Prediction
from ..schemas.prediction import PredictionRequest, PredictionResponse, PredictionSummary
from ..services.prediction_service import PredictionService
from .deps import get_current_user

router = APIRouter(prefix="/predictions", tags=["Predictions"])


@router.post("/generate")
async def generate_predictions(
    request: PredictionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate sales predictions for products."""
    # Get sales data
    query = db.query(Sale).filter(Sale.user_id == current_user.id)

    if request.product_id:
        # Verify product belongs to user
        product = db.query(Product).filter(
            Product.id == request.product_id,
            Product.user_id == current_user.id
        ).first()

        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Product not found"
            )

        query = query.filter(Sale.product_id == request.product_id)

    sales = query.all()

    if len(sales) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not enough sales data. Need at least 10 records for predictions."
        )

    # Convert to DataFrame
    sales_data = [
        {
            "product_id": s.product_id,
            "sale_date": s.sale_date,
            "quantity": s.quantity,
            "total_amount": s.total_amount
        }
        for s in sales
    ]
    df = pd.DataFrame(sales_data)
    df["sale_date"] = pd.to_datetime(df["sale_date"])

    # Train model and generate predictions
    service = PredictionService()

    try:
        # Aggregate daily sales
        daily_df = service.aggregate_daily_sales(df, request.product_id)
        daily_df = service.prepare_features(daily_df)

        mae, rmse, mape = service.train_model(daily_df, model_type="random_forest")

        # Generate predictions
        last_date = df["sale_date"].max()
        predictions = service.predict_future(last_date, request.days_ahead)

        # Save predictions to database
        saved_predictions = []
        for pred in predictions:
            prediction = Prediction(
                user_id=current_user.id,
                product_id=request.product_id,
                prediction_date=pred["date"],
                predicted_quantity=pred["predicted_quantity"],
                confidence_score=1 - (mape / 100),
                model_used=pred["model_used"]
            )
            db.add(prediction)
            saved_predictions.append(prediction)

        db.commit()

        # Detect anomalies
        anomalies = service.detect_anomalies(df)

        # Calculate trend
        trend = service.calculate_trend(df)

        return {
            "predictions": predictions,
            "metrics": {
                "mae": round(mae, 2),
                "rmse": round(rmse, 2),
                "mape": round(mape, 2),
                "model": service.model_name
            },
            "anomalies": anomalies,
            "trend": trend,
            "total_predicted": sum(p["predicted_quantity"] for p in predictions)
        }

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get("/", response_model=list[PredictionResponse])
async def get_predictions(
    product_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get saved predictions."""
    query = db.query(Prediction).filter(Prediction.user_id == current_user.id)

    if product_id:
        query = query.filter(Prediction.product_id == product_id)
    if start_date:
        query = query.filter(Prediction.prediction_date >= start_date)
    if end_date:
        query = query.filter(Prediction.prediction_date <= end_date)

    predictions = query.order_by(Prediction.prediction_date).limit(limit).all()
    return predictions


@router.get("/summary")
async def get_prediction_summary(
    days_ahead: int = Query(30, ge=1, le=90),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get prediction summary by product."""
    start_date = date.today()
    end_date = start_date + timedelta(days=days_ahead)

    # Get predictions grouped by product
    results = db.query(
        Prediction.product_id,
        Product.name.label("product_name"),
        func.sum(Prediction.predicted_quantity).label("total_predicted"),
        func.avg(Prediction.predicted_quantity).label("avg_daily"),
        func.avg(Prediction.confidence_score).label("avg_confidence")
    ).join(Product).filter(
        Prediction.user_id == current_user.id,
        Prediction.prediction_date >= start_date,
        Prediction.prediction_date <= end_date
    ).group_by(Prediction.product_id, Product.name).all()

    return [
        {
            "product_id": r.product_id,
            "product_name": r.product_name,
            "total_predicted": round(r.total_predicted, 2),
            "average_daily": round(r.avg_daily, 2),
            "confidence": round(r.avg_confidence * 100, 1) if r.avg_confidence else None
        }
        for r in results
    ]


@router.delete("/")
async def clear_predictions(
    product_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Clear old predictions."""
    query = db.query(Prediction).filter(Prediction.user_id == current_user.id)

    if product_id:
        query = query.filter(Prediction.product_id == product_id)

    deleted = query.delete()
    db.commit()

    return {"deleted": deleted}
