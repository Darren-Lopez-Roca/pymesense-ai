from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date, timedelta
from typing import Optional

from ..core.database import get_db
from ..models.user import User
from ..models.product import Product
from ..models.sale import Sale
from ..schemas.sale import SaleCreate, SaleResponse, SalesSummary, UploadResult
from ..services.file_processor import FileProcessor
from .deps import get_current_user

router = APIRouter(prefix="/sales", tags=["Sales"])


@router.get("/", response_model=list[SaleResponse])
async def get_sales(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    product_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get sales records."""
    query = db.query(Sale).filter(Sale.user_id == current_user.id)

    if product_id:
        query = query.filter(Sale.product_id == product_id)
    if start_date:
        query = query.filter(Sale.sale_date >= start_date)
    if end_date:
        query = query.filter(Sale.sale_date <= end_date)

    sales = query.order_by(Sale.sale_date.desc()).offset(skip).limit(limit).all()
    return sales


@router.get("/summary", response_model=SalesSummary)
async def get_sales_summary(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get sales summary for a period."""
    if not start_date:
        start_date = date.today() - timedelta(days=30)
    if not end_date:
        end_date = date.today()

    query = db.query(
        func.count(Sale.id).label("total_sales"),
        func.sum(Sale.total_amount).label("total_revenue"),
        func.sum(Sale.quantity).label("total_units"),
        func.avg(Sale.total_amount).label("average_sale")
    ).filter(
        Sale.user_id == current_user.id,
        Sale.sale_date >= start_date,
        Sale.sale_date <= end_date
    )

    result = query.first()

    return SalesSummary(
        total_sales=result.total_sales or 0,
        total_revenue=result.total_revenue or 0.0,
        total_units=result.total_units or 0,
        average_sale=result.average_sale or 0.0,
        period_start=start_date,
        period_end=end_date
    )


@router.post("/", response_model=SaleResponse, status_code=status.HTTP_201_CREATED)
async def create_sale(
    sale_data: SaleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new sale record."""
    # Verify product belongs to user
    product = db.query(Product).filter(
        Product.id == sale_data.product_id,
        Product.user_id == current_user.id
    ).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    sale = Sale(
        user_id=current_user.id,
        product_id=sale_data.product_id,
        sale_date=sale_data.sale_date,
        quantity=sale_data.quantity,
        unit_price=sale_data.unit_price,
        total_amount=sale_data.quantity * sale_data.unit_price
    )

    db.add(sale)

    # Update product stock
    product.current_stock = max(0, product.current_stock - sale_data.quantity)

    db.commit()
    db.refresh(sale)

    return sale


@router.post("/upload", response_model=UploadResult)
async def upload_sales_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Upload CSV or Excel file with sales data."""
    # Validate file extension
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No filename provided"
        )

    extension = file.filename.lower().split(".")[-1]
    if extension not in ["csv", "xlsx", "xls"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Allowed: CSV, XLSX, XLS"
        )

    # Process file
    df, errors, warnings = await FileProcessor.process_file(file)

    if errors:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"errors": errors, "warnings": warnings}
        )

    if df.empty:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid data found in file"
        )

    # Get or create products and import sales
    imported_rows = 0
    import_errors = []

    # Get existing products
    existing_products = {
        p.name.lower(): p for p in
        db.query(Product).filter(Product.user_id == current_user.id).all()
    }

    for _, row in df.iterrows():
        try:
            product_name = str(row["product_name"]).strip().lower()

            # Get or create product
            if product_name in existing_products:
                product = existing_products[product_name]
            else:
                product = Product(
                    user_id=current_user.id,
                    name=row["product_name"],
                    sku=row.get("sku"),
                    category=row.get("category"),
                    unit_price=row["unit_price"]
                )
                db.add(product)
                db.flush()
                existing_products[product_name] = product

            # Create sale record
            sale = Sale(
                user_id=current_user.id,
                product_id=product.id,
                sale_date=row["sale_date"].date() if hasattr(row["sale_date"], "date") else row["sale_date"],
                quantity=int(row["quantity"]),
                unit_price=float(row["unit_price"]),
                total_amount=float(row["total_amount"])
            )
            db.add(sale)
            imported_rows += 1

        except Exception as e:
            import_errors.append(f"Row error: {str(e)}")

    db.commit()

    return UploadResult(
        total_rows=len(df),
        imported_rows=imported_rows,
        errors=import_errors,
        warnings=warnings
    )


@router.get("/daily")
async def get_daily_sales(
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get daily sales for the last N days."""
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
        {
            "date": row.sale_date.isoformat(),
            "total_sales": float(row.total_sales),
            "total_units": int(row.total_units)
        }
        for row in daily_sales
    ]
