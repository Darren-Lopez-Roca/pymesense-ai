import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error
from datetime import datetime, timedelta
from typing import Tuple, Optional
import logging

logger = logging.getLogger(__name__)


class PredictionService:
    """Service for sales prediction using ML models."""

    def __init__(self):
        self.model = None
        self.model_name = None

    @staticmethod
    def prepare_features(df: pd.DataFrame) -> pd.DataFrame:
        """Prepare features for ML model."""
        df = df.copy()
        df["sale_date"] = pd.to_datetime(df["sale_date"])
        df["day_of_week"] = df["sale_date"].dt.dayofweek
        df["day_of_month"] = df["sale_date"].dt.day
        df["month"] = df["sale_date"].dt.month
        df["week_of_year"] = df["sale_date"].dt.isocalendar().week
        df["is_weekend"] = df["day_of_week"].isin([5, 6]).astype(int)
        df["days_since_start"] = (df["sale_date"] - df["sale_date"].min()).dt.days
        return df

    @staticmethod
    def aggregate_daily_sales(df: pd.DataFrame, product_id: Optional[int] = None) -> pd.DataFrame:
        """Aggregate sales by day for a product or all products."""
        df = df.copy()
        if product_id is not None:
            df = df[df["product_id"] == product_id]

        daily = df.groupby(pd.Grouper(key="sale_date", freq="D")).agg({
            "quantity": "sum",
            "total_amount": "sum"
        }).reset_index()

        daily = daily.fillna(0)
        return daily

    def train_model(
        self,
        df: pd.DataFrame,
        model_type: str = "random_forest"
    ) -> Tuple[float, float, float]:
        """Train prediction model and return metrics."""
        df = self.prepare_features(df)

        feature_columns = [
            "day_of_week", "day_of_month", "month",
            "week_of_year", "is_weekend", "days_since_start"
        ]

        X = df[feature_columns]
        y = df["quantity"]

        if len(X) < 10:
            raise ValueError("Not enough data for training. Need at least 10 records.")

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        if model_type == "linear":
            self.model = LinearRegression()
            self.model_name = "Linear Regression"
        else:
            self.model = RandomForestRegressor(
                n_estimators=100,
                max_depth=10,
                random_state=42
            )
            self.model_name = "Random Forest"

        self.model.fit(X_train, y_train)

        # Calculate metrics
        y_pred = self.model.predict(X_test)
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        mape = np.mean(np.abs((y_test - y_pred) / (y_test + 1))) * 100

        logger.info(f"Model trained: {self.model_name}, MAE: {mae:.2f}, RMSE: {rmse:.2f}, MAPE: {mape:.2f}%")

        return mae, rmse, mape

    def predict_future(
        self,
        last_date: datetime,
        days_ahead: int = 30
    ) -> list[dict]:
        """Predict sales for future days."""
        if self.model is None:
            raise ValueError("Model not trained. Call train_model first.")

        predictions = []
        start_date = pd.Timestamp(last_date.min() if hasattr(last_date, 'min') else last_date)

        for i in range(1, days_ahead + 1):
            future_date = start_date + timedelta(days=i)
            days_since_start = (future_date - start_date).days

            features = pd.DataFrame([{
                "day_of_week": future_date.dayofweek,
                "day_of_month": future_date.day,
                "month": future_date.month,
                "week_of_year": future_date.isocalendar().week,
                "is_weekend": 1 if future_date.dayofweek in [5, 6] else 0,
                "days_since_start": days_since_start
            }])

            predicted_qty = max(0, self.model.predict(features)[0])

            predictions.append({
                "date": future_date.date(),
                "predicted_quantity": round(predicted_qty, 2),
                "model_used": self.model_name
            })

        return predictions

    @staticmethod
    def detect_anomalies(df: pd.DataFrame, threshold: float = 2.0) -> list[dict]:
        """Detect anomalous sales using Z-score."""
        anomalies = []

        daily = df.groupby("sale_date")["quantity"].sum().reset_index()
        mean_qty = daily["quantity"].mean()
        std_qty = daily["quantity"].std()

        if std_qty == 0:
            return anomalies

        daily["z_score"] = (daily["quantity"] - mean_qty) / std_qty

        for _, row in daily[abs(daily["z_score"]) > threshold].iterrows():
            anomalies.append({
                "date": row["sale_date"],
                "quantity": row["quantity"],
                "z_score": round(row["z_score"], 2),
                "type": "high" if row["z_score"] > 0 else "low"
            })

        return anomalies

    @staticmethod
    def calculate_trend(df: pd.DataFrame) -> str:
        """Calculate sales trend (increasing, decreasing, stable)."""
        if len(df) < 7:
            return "insufficient_data"

        daily = df.groupby("sale_date")["quantity"].sum().reset_index()
        daily = daily.sort_values("sale_date")

        recent = daily.tail(7)["quantity"].mean()
        previous = daily.head(7)["quantity"].mean()

        if previous == 0:
            return "stable"

        change = (recent - previous) / previous * 100

        if change > 10:
            return "increasing"
        elif change < -10:
            return "decreasing"
        else:
            return "stable"
