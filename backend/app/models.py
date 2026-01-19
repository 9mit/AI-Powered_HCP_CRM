from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.db import Base

class InteractionType(str, enum.Enum):
    STRUCTURED = "structured"
    CONVERSATIONAL = "conversational"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True)
    full_name = Column(String(255))
    role = Column(String(50), default="rep")
    
    interactions = relationship("Interaction", back_populates="user")

class HCP(Base):
    __tablename__ = "hcps"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), index=True)
    specialty = Column(String(255))
    hospital = Column(String(255))
    notes = Column(Text, nullable=True)
    
    interactions = relationship("Interaction", back_populates="hcp")

class Interaction(Base):
    __tablename__ = "interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    hcp_id = Column(Integer, ForeignKey("hcps.id"), nullable=True) # Nullable if new HCP
    date = Column(DateTime, default=datetime.utcnow)
    product = Column(String(255))
    interaction_type = Column(String(50), default=InteractionType.STRUCTURED)
    
    # Content
    raw_text = Column(Text, nullable=True) # For chat logs
    notes = Column(Text, nullable=True) # For structured notes
    
    # AI Derived Fields
    summary = Column(Text, nullable=True)
    sentiment = Column(String(50), nullable=True)
    entities = Column(Text, nullable=True) # JSON string of extracted entities
    next_steps = Column(Text, nullable=True)
    
    user = relationship("User", back_populates="interactions")
    hcp = relationship("HCP", back_populates="interactions")
