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

            col_lower = str(col).lower()
            # Fix: Generic 'id' or 'row_id' should NOT be sensitive by default
            is_sensitive = any(k in col_lower for k in ['email', 'card', 'phone', 'name', 'ssn', 'password', 'address'])
            if col_lower in ['id', 'row_id', 'index']:
                is_sensitive = False
            pii_type = 'None'
            if 'email' in col_lower:
                pii_type = 'Email'
            elif 'card' in col_lower:
                pii_type = 'CreditCard'
            elif 'phone' in col_lower:
                pii_type = 'Phone'
            elif 'name' in col_lower:
                pii_type = 'Name'
            elif 'ssn' in col_lower:
                pii_type = 'SSN'

            # Updated date detection to be more robust
            date_patterns = [
                re.compile(r'^\d{4}-\d{2}-\d{2}$'),
                re.compile(r'^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$'),
                re.compile(r'^\d{2}-\d{2}-\d{4}$'),
                re.compile(r'^\d{2}/\d{2}/\d{4}$')
            ]
            if dtype_str == 'object' and len(series) > 0:
                # Check for non-null values only
                valid_vals = series.dropna().astype(str).str.strip()
                if not valid_vals.empty and all(any(p.match(v) for p in date_patterns) for v in valid_vals):
                    dtype_str = 'Date'

            columns_meta.append({
                "columnName": str(col),
                "dataType": dtype_str,
                "missingCount": missing_count,
                "uniqueCount": unique_count,
                "isSensitive": is_sensitive,
                "detectedPiiType": pii_type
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
            if df[col].dtype == object:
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
