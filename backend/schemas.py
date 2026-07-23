from datetime import date
from enum import Enum

from pydantic import BaseModel, ConfigDict


class UserRole(str, Enum):
    ADMIN = "Admin"
    PROJECT_MANAGER = "Project Manager"
    MIS_ENGINEER = "MIS Engineer"
    SITE_ENGINEER = "Site Engineer"


class ActivityStatus(str, Enum):
    PENDING = "Pending"
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"
    DELAYED = "Delayed"


class IncidentType(str, Enum):
    NEAR_MISS = "Near Miss"
    LTI = "LTI"
    SAFETY_OBSERVATION = "Safety Observation"
    TOOL_BOX_TALK = "Tool Box Talk"


class UserCreate(BaseModel):
    name: str
    role: UserRole
    email: str


class UserResponse(UserCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ProjectCreate(BaseModel):
    name: str
    client: str
    contractor: str
    start_date: date
    end_date: date
    budget: float


class ProjectResponse(ProjectCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ActivityCreate(BaseModel):
    name: str
    planned_start: date
    planned_finish: date
    actual_start: date | None = None
    actual_finish: date | None = None
    status: ActivityStatus = ActivityStatus.PENDING


class ActivityResponse(ActivityCreate):
    id: int
    project_id: int
    model_config = ConfigDict(from_attributes=True)


class DailyProgressReportCreate(BaseModel):
    date: date
    planned_qty: float
    actual_qty: float
    manpower_count: int
    remarks: str | None = None


class DailyProgressReportResponse(DailyProgressReportCreate):
    id: int
    activity_id: int
    model_config = ConfigDict(from_attributes=True)


class EquipmentLogCreate(BaseModel):
    equipment_name: str
    date: date
    running_hours: float
    breakdown_hours: float
    utilization_percent: float


class EquipmentLogResponse(EquipmentLogCreate):
    id: int
    project_id: int
    model_config = ConfigDict(from_attributes=True)


class MaterialStockCreate(BaseModel):
    material_name: str
    unit: str
    total_received: float = 0.0
    total_consumed: float = 0.0
    current_stock: float = 0.0


class MaterialStockResponse(MaterialStockCreate):
    id: int
    project_id: int
    model_config = ConfigDict(from_attributes=True)


class SafetyRecordCreate(BaseModel):
    date: date
    incident_type: IncidentType
    description: str


class SafetyRecordResponse(SafetyRecordCreate):
    id: int
    project_id: int
    model_config = ConfigDict(from_attributes=True)


class ChatRequest(BaseModel):
    project_id: int
    message: str


class ChatResponse(BaseModel):
    reply: str
