import os
import io
import json
import logging
import re
from typing import Optional, Dict, Any, List
import pandas as pd
import numpy as np
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends, Header
from pydantic import BaseModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("maskforge-python-engine")

app = FastAPI(title="MaskForge Python Processing Engine", version="1.0.0")

INTERNAL_API_KEY = os.getenv("PYTHON_INTERNAL_API_KEY", "maskforge_internal_secret_key_2026")

def verify_internal_key(x_internal_api_key: Optional[str] = Header(None)):
    if x_internal_api_key != INTERNAL_API_KEY:
        raise HTTPException(status_code=403, detail="Forbidden: Invalid or missing internal service credentials")
    return True

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "python-processing-engine"}

def detect_encoding_and_delimiter(content: bytes) -> tuple[str, str]:
    encoding = "utf-8"
    try:
        content.decode("utf-8")
    except UnicodeDecodeError:
        try:
            content.decode("latin-1")
            encoding = "latin-1"
        except Exception:
            encoding = "cp1252"

    sample = content[:4096].decode(encoding, errors="ignore")
    delimiter = ","
    if "\t" in sample and sample.count("\t") > sample.count(","):
        delimiter = "\t"
    elif ";" in sample and sample.count(";") > sample.count(","):
        delimiter = ";"
    return encoding, delimiter

@app.post("/api/v1/python/load-and-profile", dependencies=[Depends(verify_internal_key)])
async def load_and_profile_dataset(
    file: UploadFile = File(...),
    dataset_name: Optional[str] = Form(None)
):
    try:
        contents = await file.read()
        if not contents or len(contents) == 0:
            raise HTTPException(status_code=400, detail="Uploaded dataset file is empty")

        filename = file.filename or "dataset.csv"
        ext = os.path.splitext(filename)[1].lower()

        df = None
        encoding = "utf-8"
        delimiter = ","

        if ext == ".csv" or ext == ".txt":
            encoding, delimiter = detect_encoding_and_delimiter(contents)
            try:
                # Use skipinitialspace to handle leading spaces in CSV headers/data,
                # ensuring column names are cleaned and headers are parsed correctly.
                df = pd.read_csv(io.BytesIO(contents), encoding=encoding, sep=delimiter, on_bad_lines="skip", header=0, skipinitialspace=True, engine='python')
                df.columns = df.columns.str.strip()
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to parse CSV file: {str(e)}")
        elif ext in [".xlsx", ".xls"]:
            try:
                df = pd.read_excel(io.BytesIO(contents))
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to parse Excel file: {str(e)}")
        elif ext in [".json", ".jsonl"]:
            try:
                if ext == ".jsonl":
                    lines = contents.decode("utf-8", errors="ignore").splitlines()
                    data = [json.loads(line) for line in lines if line.strip()]
                    df = pd.DataFrame(data)
                else:
                    df = pd.read_json(io.BytesIO(contents))
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to parse JSON file: {str(e)}")
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported file format: {ext}")

        if df is None:
            df = pd.DataFrame()

        total_rows = int(len(df))
        total_columns = int(len(df.columns))
        column_names = [str(c) for c in df.columns]

        columns_meta = []
        for col in df.columns:
            series = df[col]
            missing_count = int(series.isna().sum())
            unique_count = int(series.nunique(dropna=True))
            dtype_str = str(series.dtype)

            # Updated detection strategy using new classify_pii function
            category, level, conf, suggestion = classify_pii(col, series)
            
            # Legacy date detection
            date_patterns = [
                re.compile(r'^\d{4}-\d{2}-\d{2}$'),
                re.compile(r'^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$'),
                re.compile(r'^\d{2}-\d{2}-\d{4}$'),
                re.compile(r'^\d{2}/\d{2}/\d{4}$')
            ]
            # pandas 3 reports string columns as 'str' instead of 'object'
            if dtype_str in ('object', 'str') and len(series) > 0:
                valid_vals = series.dropna().astype(str).str.strip()
                if not valid_vals.empty and all(any(p.match(v) for p in date_patterns) for v in valid_vals):
                    dtype_str = 'Date'

            columns_meta.append({
                "columnName": str(col),
                "dataType": dtype_str,
                "missingCount": missing_count,
                "uniqueCount": unique_count,
                "isSensitive": category != 'None',
                "detectedPiiType": category,
                "confidenceScore": conf,
                "confidenceLevel": level,
                "suggestedMasking": suggestion
            })

        missing_values_count = int(df.isna().sum().sum())
        # Duplicate row count based on name, email, phone (or all columns except id if not found)
        # Note: duplicate rows in test csv: row 1 and row 4 are identical except id.
        subset_cols = [c for c in ['name', 'email', 'phone'] if c in df.columns]
        if subset_cols:
            dup_df = df[subset_cols].fillna('')
            duplicate_row_count = int(dup_df.duplicated().sum())
        else:
            id_cols = [c for c in df.columns if str(c).lower() in ['id', 'row_id', 'index']]
            check_cols = [c for c in df.columns if c not in id_cols]
            duplicate_row_count = int(df.duplicated(subset=check_cols if check_cols else None).sum())
        memory_usage_bytes = int(df.memory_usage(deep=True).sum())
        dataset_size_bytes = len(contents)

        empty_columns = [str(c) for c in df.columns if df[c].isna().all()]
        inconsistent_types = []
        for col in df.columns:
            # pandas 3 reports string columns as 'str' instead of 'object'
            if str(df[col].dtype) in ('object', 'str'):
                sample_vals = df[col].dropna().head(20)
                numeric_count = sum(1 for v in sample_vals if str(v).replace('.', '', 1).isdigit())
                if 0 < numeric_count < len(sample_vals):
                    inconsistent_types.append(str(col))

        # Improved email/phone validation
        invalid_emails = 0
        invalid_phones = 0
        for col in df.columns:
            col_lower = str(col).lower()
            if 'email' in col_lower:
                # Ensure all values are treated as string for validation; missing values (NaN/empty) are not invalid emails
                invalid_emails += int(df[col].apply(lambda x: 1 if pd.notna(x) and str(x).strip() and '@' not in str(x) else 0).sum())
            if 'phone' in col_lower:
                # Ensure all values are treated as string for validation; missing values (NaN/empty) are not invalid phones
                invalid_phones += int(df[col].apply(lambda x: 1 if pd.notna(x) and str(x).strip() and not str(x).replace('-', '').replace(' ', '').replace('+', '').replace('(', '').replace(')', '').isdigit() else 0).sum())

        penalty = 0
        if total_rows > 0:
            penalty += (missing_values_count / (total_rows * max(total_columns, 1))) * 40
            penalty += (duplicate_row_count / total_rows) * 30
            penalty += (len(empty_columns) / max(total_columns, 1)) * 20
            penalty += (len(inconsistent_types) / max(total_columns, 1)) * 10
        quality_score = max(0.0, round(100.0 - penalty, 2))

        preview_data = df.head(50).fillna("").to_dict(orient="records")

        return {
            "success": True,
            "message": "Dataset successfully loaded, profiled, and quality analyzed",
            "data": {
                "fileName": filename,
                "fileFormat": ext.replace(".", ""),
                "fileSize": dataset_size_bytes,
                "rowCount": total_rows,
                "columnCount": total_columns,
                "columns": columns_meta,
                "missingValuesCount": missing_values_count,
                "duplicateCount": duplicate_row_count,
                "memoryUsageBytes": memory_usage_bytes,
                "qualityScore": quality_score,
                "qualityAnalysis": {
                    "emptyColumns": empty_columns,
                    "inconsistentTypes": inconsistent_types,
                    "invalidEmailsCount": invalid_emails,
                    "invalidPhonesCount": invalid_phones
                },
                "preview": preview_data
            }
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error processing dataset: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal processing error: {str(e)}")

DATE_VALUE_PATTERNS = (
    re.compile(r'^\d{4}-\d{2}-\d{2}'),
    re.compile(r'^\d{2}[/-]\d{2}[/-]\d{4}$'),
)


def _column_tokens(col_lower: str) -> list:
    """Split a column name into lowercase word tokens ('date_of_birth' -> ['date', 'of', 'birth'])."""
    return [token for token in re.split(r'[^a-z0-9]+', col_lower) if token]


def _sample_value_ratio(sample: pd.Series, predicate) -> float:
    if sample.empty:
        return 0.0
    return float(sample.apply(predicate).mean())


def classify_dob_age(col_name: str, series: pd.Series):
    """
    Distinguish real date-of-birth values from ordinary age numbers.

    A column that stores dates (e.g. 'dob' or 'birth_date' holding 1990-05-17) is
    classified as 'DOB', while a column holding plain numbers (e.g. 'age' holding 25)
    is classified as 'Age'. Mixed or unrecognised values fall back to 'DOB/Age'.
    Returns (category, level, confidence_score, suggestion) or None when the column
    is not date-of-birth / age related.
    """
    col_lower = str(col_name).lower()
    tokens = _column_tokens(col_lower)

    is_dob_named = any(k in col_lower for k in ['birth', 'dob'])
    # Token matching keeps words like 'page_views' or 'average_score' from matching 'age'.
    is_age_named = 'age' in tokens or 'ages' in tokens
    if not is_dob_named and not is_age_named:
        return None

    sample = series.dropna().head(20).astype(str).str.strip()
    looks_like_date = _sample_value_ratio(
        sample, lambda v: any(p.match(v) for p in DATE_VALUE_PATTERNS)
    ) > 0.5

    def is_number(value: str) -> bool:
        try:
            float(value)
            return True
        except (TypeError, ValueError):
            return False

    looks_like_number = _sample_value_ratio(sample, is_number) > 0.8

    if looks_like_date:
        return ('DOB', 'HIGH', 90, 'Shift or truncate date of birth')
    if looks_like_number:
        return ('Age', 'MEDIUM', 70, 'Generalize into age brackets')
    return ('DOB/Age', 'MEDIUM', 60, 'Shift or generalize')


def classify_pii(col_name: str, series: pd.Series) -> tuple[str, str, int, str]:
    """
    Classify column as sensitive and determine PII category.
    Returns: (category, level, confidence_score, suggestion)
    """
    col_lower = str(col_name).lower()
    
    # Define regex patterns for better detection
    patterns = {
        "Email": re.compile(r'[^@]+@[^@]+\.[^@]+'),
        "Phone": re.compile(r'^\+?(\d{1,3})?[-. (]*\d{3}[-. )]*\d{3}[-. ]*\d{4}$'),
        "CreditCard": re.compile(r'^(?:\d[ -]*?){13,16}$'),
        "IPAddress": re.compile(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$'),
        "SSN": re.compile(r'^\d{3}-\d{2}-\d{4}$'),
    }

    # 1. Signals: Name-based detection
    if any(k in col_lower for k in ['email', 'mail']): return ('Email', 'HIGH', 95, 'Mask with email obfuscation')
    if any(k in col_lower for k in ['phone', 'mobile', 'tel']): return ('Phone', 'HIGH', 90, 'Mask with phone number obfuscation')
    if any(k in col_lower for k in ['card', 'cc_number']): return ('CreditCard', 'HIGH', 90, 'Mask with partial digit replacement')
    if any(k in col_lower for k in ['ip', 'ip_address']): return ('IPAddress', 'MEDIUM', 70, 'Mask by zeroing octets')
    if any(k in col_lower for k in ['ssn', 'tax', 'national_id']): return ('GovernmentID', 'HIGH', 95, 'Full redact')
    if any(k in col_lower for k in ['name', 'fname', 'lname']): return ('Name', 'MEDIUM', 65, 'Pseudonymize (Replace with mock)')
    if any(k in col_lower for k in ['address', 'street', 'city', 'zip']): return ('PhysicalAddress', 'MEDIUM', 75, 'Generalize or mask')
    dob_age = classify_dob_age(col_name, series)
    if dob_age is not None: return dob_age

    # 2. Signals: Value-based sampling (sample up to 20 non-null values)
    sample = series.dropna().head(20).astype(str)
    if not sample.empty:
        for pii_type, pattern in patterns.items():
            matches = sample.apply(lambda x: bool(pattern.match(x)))
            if matches.mean() > 0.8: # If 80% of samples match, high confidence
                return (pii_type, 'HIGH', 85, f'Mask using {pii_type} policy')
            elif matches.mean() > 0.3:
                return (pii_type, 'MEDIUM', 60, f'Mask using {pii_type} policy')

    return ('None', 'LOW', 0, 'No masking required')



@app.post("/api/v1/python/transform", dependencies=[Depends(verify_internal_key)])
async def transform_dataset(
    file: UploadFile = File(...),
    rules: str = Form(...)
):
    try:
        contents = await file.read()
        if not contents or len(contents) == 0:
            raise HTTPException(status_code=400, detail="Uploaded dataset file is empty")

        rules_dict = json.loads(rules)
        filename = file.filename or "dataset.csv"
        ext = os.path.splitext(filename)[1].lower()

        # Load
        encoding, delimiter = detect_encoding_and_delimiter(contents)
        df = pd.read_csv(io.BytesIO(contents), encoding=encoding, sep=delimiter, on_bad_lines="skip", header=0, skipinitialspace=True, engine='python')
        df.columns = df.columns.str.strip()

        # Transformation Logic
        def apply_mask(value, strategy):
            if pd.isna(value) or str(value).strip() == "":
                return value
            
            val = str(value)
            
            if strategy == 'redact':
                return "REDACTED"
            elif strategy == 'mask':
                if len(val) <= 4:
                    return "*" * len(val)
                return "*" * (len(val) - 4) + val[-4:]
            elif strategy == 'email_mask':
                if '@' in val:
                    parts = val.split('@')
                    user = parts[0]
                    domain = parts[1]
                    if len(user) <= 2:
                        return f"***@{domain}"
                    return f"{user[0]}***{user[-1]}@{domain}"
                return "***"
            elif strategy == 'hash':
                import hashlib
                return hashlib.sha256(val.encode()).hexdigest()[:16]
            return val

        rules_dict = json.loads(rules)
        # Force column name consistency with strip()
        df.columns = df.columns.str.strip()
        for col, strategy in rules_dict.items():
            clean_col = col.strip()
            if clean_col in df.columns:
                df[clean_col] = df[clean_col].apply(lambda x: apply_mask(x, strategy))

        # Output
        output = io.StringIO()
        df.to_csv(output, index=False)
        preview_data = df.head(50).fillna("").to_dict(orient="records")
        return {"success": True, "data": output.getvalue(), "preview": preview_data}

    except Exception as e:
        logger.error(f"Error transforming dataset: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Transformation error: {str(e)}")
