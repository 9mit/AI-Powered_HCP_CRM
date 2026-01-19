from typing import Optional, Type, List
from pydantic import BaseModel, Field
from app.db import SessionLocal
from app.models import Interaction, InteractionType, HCP, User
import json
from datetime import datetime
from groq import Groq

# --- Schemas ---

class LogInteractionInput(BaseModel):
    """Input for logging an HCP interaction from natural language"""
    user_message: str = Field(description="The natural language description of the interaction")

class EditInteractionInput(BaseModel):
    """Input for editing interaction details"""
    corrections: str = Field(description="Natural language corrections to apply to the current interaction")

class ScheduleFollowUpInput(BaseModel):
    """Input for scheduling a follow-up"""
    follow_up_details: str = Field(description="Details about the follow-up to schedule")

class MaterialTrackerInput(BaseModel):
    """Input for tracking materials"""
    materials_info: str = Field(description="Information about materials to track")

class ComplianceCheckInput(BaseModel):
    """Input for compliance checking"""
    content: str = Field(description="Content to check for compliance")

# Global state to hold current form data
current_form_state = {
    "hcp_name": "",
    "date": "",
    "product": "",
    "sentiment": "",
    "materials_shared": "",
    "notes": ""
}

# --- Helper Functions ---

def _validate_compliance(text: str) -> dict:
    """
    Validates text for regulatory compliance.
    Returns {"valid": set[bool], "issues": List[str], "message": str}
    """
    forbidden_terms = ["guarantee", "cure", "promise", "best", "proven cure"]
    issues = [term for term in forbidden_terms if term.lower() in text.lower()]
    
    if issues:
        return {
            "valid": False,
            "issues": issues,
            "message": f"⚠️ Compliance Alert: The following terms are restricted: {', '.join(issues)}. Please revise the content."
        }
    return {"valid": True, "issues": [], "message": ""}


# --- Tools ---

class LogInteractionTool:
    name: str = "log_interaction"
    description: str = """Logs a new HCP interaction by extracting structured information from natural language.
    Use this when the user describes meeting with an HCP.
    Extract: HCP name, date, product discussed, sentiment, materials shared, and notes.
    Returns structured form data."""
    args_schema: Type[BaseModel] = LogInteractionInput

    def _run(self, user_message: str):
        global current_form_state
        from app.core.config import get_settings
        
        settings = get_settings()
        
        try:
            # Use Groq SDK to extract entities
            client = Groq(api_key=settings.GROQ_API_KEY)
            
            prompt = f"""Extract the following information from this interaction description:
            
Description: {user_message}

Please extract and return ONLY a valid JSON object with these exact fields (use empty string if not mentioned):
- hcp_name: The healthcare professional's name
- date: The date (use "today" if mentioned as today, otherwise extract the date or use current date)
- product: The product discussed
- sentiment: The sentiment (positive, negative, or neutral)
- materials_shared: Any materials or documents shared
- notes: A brief summary of the interaction

Return ONLY the JSON object, nothing else."""

            response = client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=[{"role": "user", "content": prompt}],
                temperature=0
            )
            
            # Parse the LLM response
            import re
            response_text = response.choices[0].message.content
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if json_match:
                extracted_data = json.loads(json_match.group())
            else:
                # Fallback parsing
                extracted_data = {
                    "hcp_name": "",
                    "date": datetime.now().strftime("%Y-%m-%d"),
                    "product": "",
                    "sentiment": "neutral",
                    "materials_shared": "",
                    "notes": user_message
                }
            
            # Validate compliance before saving
            validation = _validate_compliance(extracted_data.get("notes", "") + " " + extracted_data.get("product", ""))
            if not validation["valid"]:
                return {
                    "status": "error",
                    "message": validation["message"],
                    "form_data": current_form_state, # Return original state, no updates
                    "compliance_issues": validation["issues"]
                }

            # Update global form state
            current_form_state.update(extracted_data)
            
            # Store in database
            db = SessionLocal()
            try:
                hcp_name = extracted_data.get("hcp_name", "Unknown")
                hcp = db.query(HCP).filter(HCP.name == hcp_name).first()
                if not hcp:
                    hcp = HCP(name=hcp_name, specialty="Unknown", hospital="Unknown")
                    db.add(hcp)
                    db.commit()
                    db.refresh(hcp)
                
                interaction = Interaction(
                    user_id=1,  # Mock user
                    hcp_id=hcp.id,
                    product=extracted_data.get("product", "Unknown"),
                    notes=extracted_data.get("notes", ""),
                    sentiment=extracted_data.get("sentiment", "neutral"),
                    interaction_type="conversational",
                    raw_text=user_message,
                    date=datetime.now()
                )
                db.add(interaction)
                db.commit()
                db.refresh(interaction)
                
                return {
                    "status": "success",
                    "message": f"Interaction logged successfully. Form updated with extracted data.",
                    "form_data": current_form_state,
                    "interaction_id": interaction.id
                }
            finally:
                db.close()
                
        except Exception as e:
            return {
                "status": "error",
                "message": f"Error processing interaction: {str(e)}",
                "form_data": current_form_state
            }

class EditInteractionTool:
    name: str = "edit_interaction"
    description: str = """Edits the current interaction by applying corrections from natural language.
    Use this when the user wants to correct or modify previously entered information.
    Only updates the fields mentioned in the correction."""
    args_schema: Type[BaseModel] = EditInteractionInput

    def _run(self, corrections: str):
        from app.core.config import get_settings
        
        settings = get_settings()
        client = Groq(api_key=settings.GROQ_API_KEY)
        global current_form_state
        
        try:
            # llm removed
            
            prompt = f"""Given the current form state and corrections, extract what needs to be updated.

Current form state: {json.dumps(current_form_state)}

Corrections: {corrections}

Return ONLY a JSON object with the fields that need to be updated (leave out fields that shouldn't change).
Valid fields: hcp_name, date, product, sentiment, materials_shared, notes

Return ONLY the JSON object."""

            response = client.chat.completions.create(model=settings.GROQ_MODEL, messages=[{'role': 'user', 'content': prompt}], temperature=0)
            
            # Parse the LLM response
            import re
            json_match = re.search(r'\{.*\}', response.choices[0].message.content, re.DOTALL)
            if json_match:
                updates = json.loads(json_match.group())
                
                # Compliance check on updates
                check_text = updates.get("notes", "") + " " + updates.get("product", "")
                validation = _validate_compliance(check_text)
                
                if not validation["valid"]:
                     return {
                        "status": "error",
                        "message": validation["message"],
                        "form_data": current_form_state,
                        "compliance_issues": validation["issues"]
                    }
                
                current_form_state.update(updates)
            
            return {
                "status": "success",
                "message": "Form updated with corrections.",
                "form_data": current_form_state
            }
            
        except Exception as e:
            return {
                "status": "error",
                "message": f"Error applying corrections: {str(e)}",
                "form_data": current_form_state
            }

class ScheduleFollowUpTool:
    name: str = "schedule_followup"
    description: str = """Schedules a follow-up action based on the interaction.
    Use this when the user mentions needing to schedule a follow-up or next steps."""
    args_schema: Type[BaseModel] = ScheduleFollowUpInput
    
    def _run(self, follow_up_details: str):
        # Removed langchain_groq
        from app.core.config import get_settings
        
        settings = get_settings()
        
        try:
            client = Groq(api_key=settings.GROQ_API_KEY)
            
            prompt = f"""Extract follow-up information from: {follow_up_details}

Return a JSON with: action, date, priority (high/medium/low)"""

            response = client.chat.completions.create(model=settings.GROQ_MODEL, messages=[{'role': 'user', 'content': prompt}], temperature=0)
            
            return {
                "status": "scheduled",
                "message": f"Follow-up scheduled: {follow_up_details}",
                "details": response.choices[0].message.content
            }
        except Exception as e:
            return {"status": "error", "message": str(e)}

class MaterialTrackerTool:
    name: str = "track_materials"
    description: str = """Tracks and logs materials shared during HCP interactions.
    Use this to record brochures, samples, clinical data, or other materials given to HCPs."""
    args_schema: Type[BaseModel] = MaterialTrackerInput
    
    def _run(self, materials_info: str):
        global current_form_state
        
        # Update materials in form state
        current_materials = current_form_state.get("materials_shared", "")
        if current_materials:
            current_form_state["materials_shared"] = f"{current_materials}, {materials_info}"
        else:
            current_form_state["materials_shared"] = materials_info
        
        return {
            "status": "tracked",
            "message": f"Materials tracked and added to interaction record.",
            "form_data": current_form_state
        }

class ComplianceCheckerTool:
    name: str = "check_compliance"
    description: str = """Checks interaction content for regulatory compliance.
    Use this to validate that the interaction notes don't contain restricted terms or claims."""
    args_schema: Type[BaseModel] = ComplianceCheckInput

    def _run(self, content: str):
        # Removed langchain_groq
        from app.core.config import get_settings
        
        settings = get_settings()
        
        # Basic keyword checking
        forbidden_terms = ["guarantee", "cure", "promise", "best", "proven cure"]
        issues = [term for term in forbidden_terms if term.lower() in content.lower()]
        
        try:
            # Use LLM for deeper compliance check
            # Use LLM for deeper compliance check
            client = Groq(api_key=settings.GROQ_API_KEY)
            
            prompt = f"""Analyze this pharmaceutical interaction note for compliance issues:

"{content}"

Check for:
1. Unsubstantiated claims (cure, guarantee, etc.)
2. Off-label promotion indicators
3. Missing required disclosures
4. Inappropriate language

Return: "COMPLIANT" or "FLAGGED: [specific issues]" """

            response = client.chat.completions.create(model=settings.GROQ_MODEL, messages=[{'role': 'user', 'content': prompt}], temperature=0)
            
            if issues or "FLAGGED" in response.choices[0].message.content:
                return {
                    "status": "flagged",
                    "issues": issues,
                    "message": f"Compliance alert: {response.choices[0].message.content}",
                    "recommendation": "Review and revise before submitting."
                }
            return {
                "status": "clean",
                "message": "Content appears compliant with regulations.",
                "details": response.choices[0].message.content
            }
        except Exception as e:
            if issues:
                return {"status": "flagged", "issues": issues, "message": f"Found restricted terms: {', '.join(issues)}"}
            return {"status": "clean", "message": "Basic compliance check passed."}

class InsightsGeneratorInput(BaseModel):
    """Input for generating insights"""
    query: str = Field(description="What kind of insights to generate")

class InsightsGeneratorTool:
    name: str = "generate_insights"
    description: str = "Generates insights from interaction history."
    args_schema: Type[BaseModel] = InsightsGeneratorInput
    
    def _run(self, query: str):
        # Mock insights for now
        return {
            "trending_topics": ["Side effects", "Dosage queries"],
            "sentiment": "Positive",
            "engagement": "High",
            "message": "Insights generated based on recent interactions."
        }
