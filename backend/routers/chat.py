from __future__ import annotations

from datetime import date
import os

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

import google.generativeai as genai

from database import get_db
from models import Activity, Project
from schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/ai", tags=["chat"])


def _build_context(project: Project, activities: list[Activity]) -> str:
    today = date.today()
    delayed_activities: list[str] = []

    for activity in activities:
        is_late = activity.status.value == "Delayed"
        overdue_planned_finish = activity.planned_finish < today and activity.actual_finish is None
        overdue_start = activity.planned_start < today and activity.actual_start is None
        finished_late = activity.actual_finish is not None and activity.actual_finish > activity.planned_finish

        if is_late or overdue_planned_finish or overdue_start or finished_late:
            delayed_activities.append(
                "{" 
                f"activity_id: {activity.id}, name: {activity.name}, status: {activity.status.value}, "
                f"planned_start: {activity.planned_start}, planned_finish: {activity.planned_finish}, "
                f"actual_start: {activity.actual_start}, actual_finish: {activity.actual_finish}"
                "}"
            )

    all_activities = [
        "{" 
        f"activity_id: {activity.id}, name: {activity.name}, status: {activity.status.value}, "
        f"planned_start: {activity.planned_start}, planned_finish: {activity.planned_finish}, "
        f"actual_start: {activity.actual_start}, actual_finish: {activity.actual_finish}"
        "}"
        for activity in activities
    ]

    return (
        f"Project Context: Project {project.name} (client: {project.client}, contractor: {project.contractor}, "
        f"start_date: {project.start_date}, end_date: {project.end_date}, budget: {project.budget}). "
        f"All activities: {all_activities}. "
        f"Delayed or lagging activities: {delayed_activities}."
    )


@router.post("/chat/", response_model=ChatResponse)
def chat(request: ChatRequest, db: Session = Depends(get_db)):
    project = db.get(Project, request.project_id)
    if project is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    activities = db.query(Activity).filter(Activity.project_id == request.project_id).all()
    context = _build_context(project, activities)
    prompt = (
        f"Context: {context} "
        f"The user asks: {request.message}. "
        "Answer based strictly on the context. If the context is insufficient, say so clearly."
    )

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_api_key_here":
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GEMINI_API_KEY is missing. Add a valid key to the .env file.",
        )

    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        reply = getattr(response, "text", None)
        if not reply:
            raise RuntimeError("Gemini returned an empty response")
        return ChatResponse(reply=reply)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI chat request failed: {exc}",
        ) from exc