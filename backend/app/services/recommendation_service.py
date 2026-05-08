from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.orm import Session
import logging

logger = logging.getLogger(__name__)


class RecommendationService:
    """Service to generate stock and sales recommendations."""

    @staticmethod
    def check_stock_levels(
        product_id: int,
        product_name: str,
        current_stock: int,
        min_stock: int,
        avg_daily_sales: float
    ) -> list[dict]:
        """Generate stock level recommendations."""
        recommendations = []

        # Critical stock
        if current_stock <= 0:
            recommendations.append({
                "product_id": product_id,
                "recommendation_type": "restock",
                "priority": "critical",
                "title": f"Stock agotado: {product_name}",
                "description": f"El producto {product_name} no tiene stock disponible. Se recomienda reabastecer inmediatamente."
            })
        # Low stock
        elif current_stock <= min_stock:
            days_until_stockout = int(current_stock / avg_daily_sales) if avg_daily_sales > 0 else None
            recommendations.append({
                "product_id": product_id,
                "recommendation_type": "restock",
                "priority": "high",
                "title": f"Stock bajo: {product_name}",
                "description": f"El producto {product_name} tiene {current_stock} unidades, por debajo del mínimo ({min_stock}). "
                              f"{'Estimación de días hasta agotarse: ' + str(days_until_stockout) if days_until_stockout else ''}"
            })
        # Warning level (approaching min stock)
        elif current_stock <= min_stock * 1.5:
            recommendations.append({
                "product_id": product_id,
                "recommendation_type": "restock",
                "priority": "medium",
                "title": f"Stock próximo al mínimo: {product_name}",
                "description": f"El producto {product_name} tiene {current_stock} unidades, acercándose al mínimo establecido ({min_stock})."
            })

        return recommendations

    @staticmethod
    def check_overstock(
        product_id: int,
        product_name: str,
        current_stock: int,
        avg_daily_sales: float,
        days_threshold: int = 90
    ) -> list[dict]:
        """Check for overstocked products."""
        recommendations = []

        if avg_daily_sales > 0:
            days_of_stock = current_stock / avg_daily_sales
            if days_of_stock > days_threshold:
                recommendations.append({
                    "product_id": product_id,
                    "recommendation_type": "reduce_stock",
                    "priority": "low",
                    "title": f"Exceso de stock: {product_name}",
                    "description": f"El producto {product_name} tiene stock para {int(days_of_stock)} días. "
                                  f"Considere reducir pedidos o hacer una promoción."
                })

        return recommendations

    @staticmethod
    def check_slow_moving(
        product_id: int,
        product_name: str,
        days_since_last_sale: int,
        threshold_days: int = 30
    ) -> list[dict]:
        """Check for slow-moving products."""
        recommendations = []

        if days_since_last_sale > threshold_days:
            recommendations.append({
                "product_id": product_id,
                "recommendation_type": "promotion",
                "priority": "medium",
                "title": f"Producto sin rotación: {product_name}",
                "description": f"El producto {product_name} no ha tenido ventas en {days_since_last_sale} días. "
                              f"Considere una promoción o revisar el precio."
            })

        if days_since_last_sale > threshold_days * 2:
            recommendations.append({
                "product_id": product_id,
                "recommendation_type": "discontinue",
                "priority": "low",
                "title": f"Considerar descontinuar: {product_name}",
                "description": f"El producto {product_name} no ha tenido ventas en {days_since_last_sale} días. "
                              f"Evalúe si debe mantenerlo en catálogo."
            })

        return recommendations

    @staticmethod
    def analyze_price_opportunity(
        product_id: int,
        product_name: str,
        unit_price: float,
        unit_cost: float,
        sales_trend: str
    ) -> list[dict]:
        """Analyze pricing opportunities based on sales trend."""
        recommendations = []

        margin = (unit_price - unit_cost) / unit_price * 100 if unit_price > 0 else 0

        # High sales with good margin - opportunity to increase price
        if sales_trend == "increasing" and margin > 30:
            recommendations.append({
                "product_id": product_id,
                "recommendation_type": "price_adjustment",
                "priority": "low",
                "title": f"Oportunidad de ajuste de precio: {product_name}",
                "description": f"El producto {product_name} tiene ventas crecientes y un margen del {margin:.1f}%. "
                              f"Puede considerar un pequeño aumento de precio."
            })

        # Low margin warning
        if 0 < margin < 15:
            recommendations.append({
                "product_id": product_id,
                "recommendation_type": "price_adjustment",
                "priority": "medium",
                "title": f"Margen bajo: {product_name}",
                "description": f"El producto {product_name} tiene un margen de solo {margin:.1f}%. "
                              f"Revise el precio de venta o busque mejores costes."
            })

        return recommendations

    def generate_all_recommendations(
        self,
        products: list[dict],
        sales_data: dict
    ) -> list[dict]:
        """Generate all recommendations for a list of products."""
        all_recommendations = []

        for product in products:
            product_id = product["id"]
            product_name = product["name"]
            current_stock = product.get("current_stock", 0)
            min_stock = product.get("min_stock", 0)
            unit_price = product.get("unit_price", 0)
            unit_cost = product.get("unit_cost", 0)

            # Get sales stats for product
            product_sales = sales_data.get(product_id, {})
            avg_daily_sales = product_sales.get("avg_daily_sales", 0)
            days_since_last_sale = product_sales.get("days_since_last_sale", 0)
            sales_trend = product_sales.get("trend", "stable")

            # Stock recommendations
            all_recommendations.extend(
                self.check_stock_levels(
                    product_id, product_name, current_stock, min_stock, avg_daily_sales
                )
            )

            # Overstock recommendations
            all_recommendations.extend(
                self.check_overstock(
                    product_id, product_name, current_stock, avg_daily_sales
                )
            )

            # Slow moving recommendations
            all_recommendations.extend(
                self.check_slow_moving(
                    product_id, product_name, days_since_last_sale
                )
            )

            # Price recommendations
            all_recommendations.extend(
                self.analyze_price_opportunity(
                    product_id, product_name, unit_price, unit_cost, sales_trend
                )
            )

        return all_recommendations
