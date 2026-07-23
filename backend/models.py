from enum import Enum

from sqlalchemy import Column, Date, Enum as SQLEnum, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from database import Base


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


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    role = Column(SQLEnum(UserRole, name="user_role"), nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    client = Column(String, nullable=False)
    contractor = Column(String, nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    budget = Column(Float, nullable=False)

    activities = relationship("Activity", back_populates="project", cascade="all, delete-orphan")
    equipment_logs = relationship("EquipmentLog", back_populates="project", cascade="all, delete-orphan")
    material_stocks = relationship("MaterialStock", back_populates="project", cascade="all, delete-orphan")
    safety_records = relationship("SafetyRecord", back_populates="project", cascade="all, delete-orphan")


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    name = Column(String, nullable=False)
    planned_start = Column(Date, nullable=False)
    planned_finish = Column(Date, nullable=False)
    actual_start = Column(Date, nullable=True)
    actual_finish = Column(Date, nullable=True)
    status = Column(SQLEnum(ActivityStatus, name="activity_status"), nullable=False)

    project = relationship("Project", back_populates="activities")
    dprs = relationship("DailyProgressReport", back_populates="activity", cascade="all, delete-orphan")


class DailyProgressReport(Base):
    __tablename__ = "daily_progress_reports"

    id = Column(Integer, primary_key=True, index=True)
    activity_id = Column(Integer, ForeignKey("activities.id"), nullable=False)
    date = Column(Date, nullable=False)
    planned_qty = Column(Float, nullable=False)
    actual_qty = Column(Float, nullable=False)
    manpower_count = Column(Integer, nullable=False)
    remarks = Column(String, nullable=True)

    activity = relationship("Activity", back_populates="dprs")


class EquipmentLog(Base):
    __tablename__ = "equipment_logs"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    equipment_name = Column(String, nullable=False)
    date = Column(Date, nullable=False)
    running_hours = Column(Float, nullable=False)
    breakdown_hours = Column(Float, nullable=False)
    utilization_percent = Column(Float, nullable=False)

    project = relationship("Project", back_populates="equipment_logs")


class MaterialStock(Base):
    __tablename__ = "material_stocks"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    material_name = Column(String, nullable=False)
    unit = Column(String, nullable=False)
    total_received = Column(Float, nullable=False, default=0.0)
    total_consumed = Column(Float, nullable=False, default=0.0)
    current_stock = Column(Float, nullable=False, default=0.0)

    project = relationship("Project", back_populates="material_stocks")


class SafetyRecord(Base):
    __tablename__ = "safety_records"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    date = Column(Date, nullable=False)
    incident_type = Column(SQLEnum(IncidentType, name="incident_type"), nullable=False)
    description = Column(String, nullable=False)

    project = relationship("Project", back_populates="safety_records")
