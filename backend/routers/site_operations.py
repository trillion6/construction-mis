from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import EquipmentLog, IncidentType, MaterialStock, Project, SafetyRecord
from schemas import (
    EquipmentLogCreate,
    EquipmentLogResponse,
    MaterialStockCreate,
    MaterialStockResponse,
    SafetyRecordCreate,
    SafetyRecordResponse,
)

router = APIRouter(prefix="/projects", tags=["site-operations"])


@router.post("/{project_id}/equipment/", response_model=EquipmentLogResponse, status_code=status.HTTP_201_CREATED)
def create_equipment_log(project_id: int, payload: EquipmentLogCreate, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    equipment_log = EquipmentLog(project_id=project_id, **payload.model_dump())
    db.add(equipment_log)
    db.commit()
    db.refresh(equipment_log)
    return equipment_log


@router.get("/{project_id}/equipment/", response_model=list[EquipmentLogResponse])
def list_equipment_logs(project_id: int, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    return db.query(EquipmentLog).filter(EquipmentLog.project_id == project_id).all()


@router.post("/{project_id}/materials/", response_model=MaterialStockResponse, status_code=status.HTTP_201_CREATED)
def upsert_material_stock(project_id: int, payload: MaterialStockCreate, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    material_stock = (
        db.query(MaterialStock)
        .filter(
            MaterialStock.project_id == project_id,
            MaterialStock.material_name == payload.material_name,
            MaterialStock.unit == payload.unit,
        )
        .first()
    )

    if material_stock is None:
        material_stock = MaterialStock(project_id=project_id, **payload.model_dump())
        db.add(material_stock)
    else:
        for field, value in payload.model_dump().items():
            setattr(material_stock, field, value)

    db.commit()
    db.refresh(material_stock)
    return material_stock


@router.get("/{project_id}/materials/", response_model=list[MaterialStockResponse])
def list_material_stock(project_id: int, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    return db.query(MaterialStock).filter(MaterialStock.project_id == project_id).all()


@router.post("/{project_id}/safety/", response_model=SafetyRecordResponse, status_code=status.HTTP_201_CREATED)
def create_safety_record(project_id: int, payload: SafetyRecordCreate, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    safety_record = SafetyRecord(project_id=project_id, **payload.model_dump())
    db.add(safety_record)
    db.commit()
    db.refresh(safety_record)
    return safety_record


@router.get("/{project_id}/safety/", response_model=list[SafetyRecordResponse])
def list_safety_records(project_id: int, db: Session = Depends(get_db)):
    project = db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    return db.query(SafetyRecord).filter(SafetyRecord.project_id == project_id).all()