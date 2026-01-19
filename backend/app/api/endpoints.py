from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db import get_db
from app.models import Interaction, InteractionType
from pydantic import BaseModel
from app.ai.agent import get_agent

router = APIRouter()

# --- Schemas ---
class InteractionCreate(BaseModel):
    user_id: int
    hcp_id: Optional[int] = None
    hcp_name: Optional[str] = None # For quick log
    product: str
    notes: str
    interaction_type: str = "structured"

class InteractionResponse(BaseModel):
    id: int
    hcp_name: Optional[str] = None
    product: str
    date: str
    notes: str
    summary: Optional[str] = None

    class Config:
        from_attributes = True

class ChatInput(BaseModel):
    message: str
    thread_id: str = "default"

# --- Endpoints ---

@router.get("/interactions", response_model=List[InteractionResponse])
def get_interactions(skip: int = 0, limit: int = 20, db: Session = Depends(get_db)):
    interactions = db.query(Interaction).offset(skip).limit(limit).all()
    # Populate hcp_name manually if needed or rely on ORM lazy load converted to pydantic
    # Simple mapping for response
    results = []
    for i in interactions:
        hcp_name = i.hcp.name if i.hcp else "Unknown"
        results.append(InteractionResponse(
            id=i.id,
            hcp_name=hcp_name,
            product=i.product,
            date=str(i.date),
            notes=i.notes or "",
            summary=i.summary
        ))
    return results

@router.post("/interactions")
def create_interaction(interaction: InteractionCreate, db: Session = Depends(get_db)):
    # Basic create without AI intervention (Legacy/Structured mode directly)
    # The Agent creates interactions via tools, but this endpoint is for the direct Form submit.
    # We should use logic similar to the tool.
    
    from app.models import HCP
    from datetime import datetime
    
    hcp = None
    if interaction.hcp_id:
        hcp = db.query(HCP).filter(HCP.id == interaction.hcp_id).first()
    elif interaction.hcp_name:
        hcp = db.query(HCP).filter(HCP.name == interaction.hcp_name).first()
        if not hcp:
            hcp = HCP(name=interaction.hcp_name, specialty="Unknown", hospital="Unknown")
            db.add(hcp)
            db.commit()
            db.refresh(hcp)
            
    if not hcp:
        raise HTTPException(status_code=400, detail="HCP required")

    db_interaction = Interaction(
        user_id=interaction.user_id,
        hcp_id=hcp.id,
        product=interaction.product,
        notes=interaction.notes,
        interaction_type=interaction.interaction_type,
        date=datetime.now()
    )
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    
    return InteractionResponse(
        id=db_interaction.id,
        hcp_name=hcp.name,
        product=db_interaction.product,
        date=str(db_interaction.date),
        notes=db_interaction.notes,
        summary=db_interaction.summary
    )

@router.post("/agent/chat")
def chat_with_agent(input: ChatInput):
    """
    Interact with the AI agent powered by Groq.
    Returns both the AI response and any form data updates.
    """
    from app.ai.agent import process_user_message
    
    # Process the message through Groq
    result = process_user_message(input.message)
    
    return {
        "response": result["response"],
        "form_data": result["form_data"]
    }
