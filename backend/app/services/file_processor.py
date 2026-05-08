import pandas as pd
from io import BytesIO
from datetime import datetime
from typing import Tuple
from fastapi import UploadFile
import logging

logger = logging.getLogger(__name__)


class FileProcessor:
    """Service to process uploaded CSV and Excel files."""

    REQUIRED_COLUMNS = ["product_name", "sale_date", "quantity", "unit_price"]
    OPTIONAL_COLUMNS = ["sku", "category"]

    @staticmethod
    async def read_file(file: UploadFile) -> pd.DataFrame:
        """Read uploaded file and return DataFrame."""
        content = await file.read()
        file_extension = file.filename.lower().split(".")[-1]

        if file_extension == "csv":
            df = pd.read_csv(BytesIO(content))
        elif file_extension in ["xlsx", "xls"]:
            df = pd.read_excel(BytesIO(content))
        else:
            raise ValueError(f"Unsupported file format: {file_extension}")

        return df

    @classmethod
    def validate_columns(cls, df: pd.DataFrame) -> Tuple[bool, list[str]]:
        """Validate that required columns are present."""
        errors = []
        df_columns_lower = [col.lower().strip() for col in df.columns]

        for required in cls.REQUIRED_COLUMNS:
            if required not in df_columns_lower:
                errors.append(f"Missing required column: {required}")

        return len(errors) == 0, errors

    @staticmethod
    def normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
        """Normalize column names to snake_case."""
        df.columns = [col.lower().strip().replace(" ", "_") for col in df.columns]
        return df

    @staticmethod
    def clean_data(df: pd.DataFrame) -> Tuple[pd.DataFrame, list[str]]:
        """Clean and validate data."""
        warnings = []
        original_count = len(df)

        # Remove completely empty rows
        df = df.dropna(how="all")

        # Convert sale_date to datetime
        if "sale_date" in df.columns:
            df["sale_date"] = pd.to_datetime(df["sale_date"], errors="coerce")
            invalid_dates = df["sale_date"].isna().sum()
            if invalid_dates > 0:
                warnings.append(f"{invalid_dates} rows with invalid dates will be skipped")
                df = df.dropna(subset=["sale_date"])

        # Ensure quantity is numeric and positive
        if "quantity" in df.columns:
            df["quantity"] = pd.to_numeric(df["quantity"], errors="coerce")
            invalid_qty = df["quantity"].isna().sum()
            if invalid_qty > 0:
                warnings.append(f"{invalid_qty} rows with invalid quantities will be skipped")
            df = df[df["quantity"] > 0]

        # Ensure unit_price is numeric and positive
        if "unit_price" in df.columns:
            df["unit_price"] = pd.to_numeric(df["unit_price"], errors="coerce")
            df = df[df["unit_price"] >= 0]

        # Remove rows with missing product names
        if "product_name" in df.columns:
            df = df.dropna(subset=["product_name"])
            df["product_name"] = df["product_name"].astype(str).str.strip()

        removed_count = original_count - len(df)
        if removed_count > 0:
            warnings.append(f"Total {removed_count} rows removed during cleaning")

        return df, warnings

    @classmethod
    async def process_file(cls, file: UploadFile) -> Tuple[pd.DataFrame, list[str], list[str]]:
        """Process uploaded file and return clean DataFrame with errors and warnings."""
        errors = []
        warnings = []

        try:
            # Read file
            df = await cls.read_file(file)

            # Normalize columns
            df = cls.normalize_columns(df)

            # Validate columns
            is_valid, validation_errors = cls.validate_columns(df)
            if not is_valid:
                return pd.DataFrame(), validation_errors, warnings

            # Clean data
            df, clean_warnings = cls.clean_data(df)
            warnings.extend(clean_warnings)

            # Calculate total_amount
            df["total_amount"] = df["quantity"] * df["unit_price"]

            return df, errors, warnings

        except Exception as e:
            logger.error(f"Error processing file: {str(e)}")
            errors.append(f"Error processing file: {str(e)}")
            return pd.DataFrame(), errors, warnings
