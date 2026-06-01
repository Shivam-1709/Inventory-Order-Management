from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Customer, Order, Product
from app.schemas import DashboardStats, ProductResponse

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

LOW_STOCK_THRESHOLD = 10


@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    products = db.query(Product).order_by(Product.quantity_in_stock).all()
    low_stock = [p for p in products if p.quantity_in_stock <= LOW_STOCK_THRESHOLD]
    return DashboardStats(
        total_products=db.query(Product).count(),
        total_customers=db.query(Customer).count(),
        total_orders=db.query(Order).count(),
        low_stock_products=[ProductResponse.model_validate(p) for p in low_stock],
    )
