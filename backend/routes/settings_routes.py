from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, AlertThreshold
from schemas import ThresholdUpdate, ThresholdResponse
from auth import get_current_user

router = APIRouter(prefix="/api/settings", tags=["Settings"])


@router.get("/thresholds", response_model=ThresholdResponse)
def get_thresholds(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    thresholds = db.query(AlertThreshold).filter(
        AlertThreshold.user_id == current_user.id
    ).first()

    if not thresholds:
        # Create default thresholds
        thresholds = AlertThreshold(user_id=current_user.id)
        db.add(thresholds)
        db.commit()
        db.refresh(thresholds)

    return ThresholdResponse.model_validate(thresholds)


@router.put("/thresholds", response_model=ThresholdResponse)
def update_thresholds(
    data: ThresholdUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    thresholds = db.query(AlertThreshold).filter(
        AlertThreshold.user_id == current_user.id
    ).first()

    if not thresholds:
        thresholds = AlertThreshold(user_id=current_user.id)
        db.add(thresholds)

    thresholds.tds = data.tds
    thresholds.tss = data.tss
    thresholds.ph_min = data.ph_min
    thresholds.ph_max = data.ph_max

    db.commit()
    db.refresh(thresholds)

    return ThresholdResponse.model_validate(thresholds)
