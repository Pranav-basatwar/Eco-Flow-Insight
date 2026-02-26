from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, Dataset, DataPoint
from schemas import DatasetResponse, DatasetListResponse
from auth import get_current_user
import pandas as pd
import io

router = APIRouter(prefix="/api/datasets", tags=["Datasets"])


def find_column(columns: list, keyword: str) -> str | None:
    """Fuzzy-match a column name containing the keyword (case-insensitive)."""
    for col in columns:
        if keyword.lower() in col.lower():
            return col
    return None


@router.post("/upload", response_model=DatasetResponse)
async def upload_dataset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    extension = file.filename.rsplit(".", 1)[-1].lower()
    if extension not in ("csv", "xlsx", "xls"):
        raise HTTPException(status_code=400, detail="Only CSV and Excel files are accepted")

    try:
        contents = await file.read()

        if extension == "csv":
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse file: {str(e)}")

    if df.empty:
        raise HTTPException(status_code=400, detail="The uploaded file is empty")

    # Find TDS, pH, TSS columns
    tds_col = find_column(df.columns.tolist(), "TDS")
    ph_col = find_column(df.columns.tolist(), "pH")
    tss_col = find_column(df.columns.tolist(), "TSS")

    if not any([tds_col, ph_col, tss_col]):
        raise HTTPException(
            status_code=400,
            detail="File must contain at least one of: TDS, pH, TSS columns",
        )

    # Find timestamp column
    timestamp_col = find_column(df.columns.tolist(), "timestamp") or find_column(df.columns.tolist(), "date") or find_column(df.columns.tolist(), "time")

    # Create dataset record
    dataset = Dataset(
        user_id=current_user.id,
        name=file.filename,
        row_count=len(df),
    )
    db.add(dataset)
    db.commit()
    db.refresh(dataset)

    # Insert data points
    data_points = []
    for idx, row in df.iterrows():
        dp = DataPoint(
            dataset_id=dataset.id,
            row_index=int(idx),
            timestamp=str(row[timestamp_col]) if timestamp_col and pd.notna(row.get(timestamp_col)) else None,
            tds=float(row[tds_col]) if tds_col and pd.notna(row.get(tds_col)) else None,
            ph=float(row[ph_col]) if ph_col and pd.notna(row.get(ph_col)) else None,
            tss=float(row[tss_col]) if tss_col and pd.notna(row.get(tss_col)) else None,
        )
        data_points.append(dp)

    db.bulk_save_objects(data_points)
    db.commit()

    return DatasetResponse.model_validate(dataset)


@router.get("/", response_model=DatasetListResponse)
def list_datasets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    datasets = (
        db.query(Dataset)
        .filter(Dataset.user_id == current_user.id)
        .order_by(Dataset.upload_date.desc())
        .all()
    )
    return DatasetListResponse(
        datasets=[DatasetResponse.model_validate(ds) for ds in datasets]
    )


@router.delete("/{dataset_id}")
def delete_dataset(
    dataset_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dataset = (
        db.query(Dataset)
        .filter(Dataset.id == dataset_id, Dataset.user_id == current_user.id)
        .first()
    )
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    db.delete(dataset)
    db.commit()
    return {"message": "Dataset deleted successfully"}
