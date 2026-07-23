from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import Activity, DailyProgressReport
from schemas import DailyProgressReportCreate, DailyProgressReportResponse

router = APIRouter(tags=["dpr"])


@router.post("/activities/{activity_id}/dpr/", response_model=DailyProgressReportResponse, status_code=status.HTTP_201_CREATED)
def submit_dpr(
    activity_id: int,
    dpr_in: DailyProgressReportCreate,
    db: Session = Depends(get_db),
):
    activity = db.get(Activity, activity_id)
    if activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found")

    dpr = DailyProgressReport(activity_id=activity_id, **dpr_in.model_dump())
    db.add(dpr)
    db.commit()
    db.refresh(dpr)
    return dpr


@router.get("/activities/{activity_id}/dpr/", response_model=list[DailyProgressReportResponse])
def list_dprs(activity_id: int, db: Session = Depends(get_db)):
    activity = db.get(Activity, activity_id)
    if activity is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Activity not found")

    return db.query(DailyProgressReport).filter(DailyProgressReport.activity_id == activity_id).all()