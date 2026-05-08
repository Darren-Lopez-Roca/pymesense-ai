from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional

from ..core.database import get_db
from ..models.user import User
from ..models.product import Product
from ..models.sale import Sale
from ..schemas.product import ProductCreate, ProductUpdate, ProductResponse, ProductWithStats
from .deps import get_current_user

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("/", response_model=list[ProductResponse])
async def get_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    category: Optional[str] = None,
    is_active: Optional[bool] = True,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all products for current user."""
    query = db.query(Product).filter(Product.user_id == current_user.id)

    if category:
        query = query.filter(Product.category == category)
    if is_active is not None:
        query = query.filter(Product.is_active == is_active)

    products = query.offset(skip).limit(limit).all()
    return products


@router.get("/stats", response_model=list[ProductWithStats])
async def get_products_with_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all products with sales statistics."""
    products = db.query(Product).filter(
        Product.user_id == current_user.id,
        Product.is_active == True
    ).all()

    result = []
    for product in products:
        # Calculate sales stats
        sales_stats = db.query(
            func.sum(Sale.quantity).label("total_units"),
            func.sum(Sale.total_amount).label("total_revenue")
        ).filter(Sale.product_id == product.id).first()

        total_sales = sales_stats.total_units or 0
        total_revenue = sales_stats.total_revenue or 0

        # Determine stock status
        if product.current_stock <= 0:
            stock_status = "critical"
        elif product.current_stock <= product.min_stock:
            stock_status = "low"
        elif product.current_stock > product.min_stock * 3:
            stock_status = "overstocked"
        else:
            stock_status = "normal"

        product_dict = {
            **ProductResponse.model_validate(product).model_dump(),
            "total_sales": total_sales,
            "total_revenue": total_revenue,
            "stock_status": stock_status
        }
        result.append(ProductWithStats(**product_dict))

    return result


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific product."""
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.user_id == current_user.id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return product


@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new product."""
    product = Product(
        user_id=current_user.id,
        **product_data.model_dump()
    )

    db.add(product)
    db.commit()
    db.refresh(product)

    return product


@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update a product."""
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.user_id == current_user.id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    update_data = product_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Soft delete a product (set is_active to False)."""
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.user_id == current_user.id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    product.is_active = False
    db.commit()


@router.get("/categories/list")
async def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get list of product categories."""
    categories = db.query(Product.category).filter(
        Product.user_id == current_user.id,
        Product.category.isnot(None)
    ).distinct().all()

    return [cat[0] for cat in categories if cat[0]]
