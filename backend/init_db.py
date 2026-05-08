"""Script para inicializar la base de datos SQLite"""
import sys
sys.path.insert(0, '.')

from app.core.database import engine, Base
from app.models.user import User
from app.models.product import Product
from app.models.sale import Sale
from app.models.prediction import Prediction
from app.models.recommendation import Recommendation

print("Creando tablas en la base de datos...")
Base.metadata.create_all(bind=engine)
print("Tablas creadas correctamente!")

# Verificar tablas creadas
from sqlalchemy import inspect
inspector = inspect(engine)
tables = inspector.get_table_names()
print(f"Tablas existentes: {tables}")
