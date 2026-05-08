from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, Date, String
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    prediction_date = Column(Date, nullable=False)
    predicted_quantity = Column(Float, nullable=False)
    confidence_score = Column(Float)
    model_used = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    owner = relationship("User", back_populates="predictions")
    product = relationship("Product", back_populates="predictions")
