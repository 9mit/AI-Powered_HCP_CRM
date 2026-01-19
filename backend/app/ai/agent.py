import os
import json
from typing import TypedDict, Annotated, Sequence, Dict, Any
import operator
from groq import Groq
from app.ai.tools import (
    LogInteractionTool, EditInteractionTool, ComplianceCheckerTool,
    InsightsGeneratorTool, ScheduleFollowUpTool, MaterialTrackerTool
)
from app.core.config import get_settings

settings = get_settings()

# Define Tools
tools_map = {
    "log_interaction": LogInteractionTool(),
    "edit_interaction": EditInteractionTool(),
    "schedule_followup": ScheduleFollowUpTool(),
    "track_materials": MaterialTrackerTool(),
    "check_compliance": ComplianceCheckerTool()
}

# Tool schemas for Groq function calling
tools_schema = [
    {
        "type": "function",
        "function": {
            "name": "log_interaction",
            "description": "Logs a new HCP interaction by extracting structured information from natural language.",
            "parameters": {
                "type": "object",
                "properties": {
                    "user_message": {
                        "type": "string",
                        "description": "The natural language description of the interaction"
                    }
                },
                "required": ["user_message"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "edit_interaction",
            "description": "Edits the current interaction by applying corrections from natural language.",
            "parameters": {
                "type": "object",
                "properties": {
                    "corrections": {
                        "type": "string",
                        "description": "Natural language corrections to apply"
                    }
                },
                "required": ["corrections"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "schedule_followup",
            "description": "Schedules a follow-up action based on the interaction.",
            "parameters": {
                "type": "object",
                "properties": {
                    "follow_up_details": {
                        "type": "string",
                        "description": "Details about the follow-up to schedule"
                    }
                },
                "required": ["follow_up_details"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "track_materials",
            "description": "Tracks and logs materials shared during HCP interactions.",
            "parameters": {
                "type": "object",
                "properties": {
                    "materials_info": {
                        "type": "string",
                        "description": "Information about materials to track"
                    }
                },
                "required": ["materials_info"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "check_compliance",
            "description": "Validates content for regulatory compliance.",
            "parameters": {
                "type": "object",
                "properties": {
                    "content": {
                        "type": "string",
                        "description": "Content to check for compliance"
                    }
                },
                "required": ["content"]
            }
        }
    }
]

# Message types
class Message(TypedDict):
    role: str
    content: str

class AgentState(TypedDict):
    messages: Annotated[Sequence[Message], operator.add]

# Lazy initialization
_groq_client = None

def get_groq_client():
    """Get Groq client instance"""
    global _groq_client
    if _groq_client is None:
        _groq_client = Groq(api_key=settings.GROQ_API_KEY)
    return _groq_client

def process_user_message(user_message: str) -> Dict[str, Any]:
    """Process a user message and return AI response with tool calls if needed"""
    
    client = get_groq_client()
    
    # System message
    system_prompt = """You are an AI assistant for a Pharmaceutical CRM that controls a form interface.

Your capabilities:
1. **log_interaction**: Extract HCP name, date, product, sentiment, materials shared from natural language
2. **edit_interaction**: Apply corrections to the form fields
3. **check_compliance**: Validate content for restricted terms (e.g. guarantee, cure)

CRITICAL INSTRUCTIONS:
- When a user describes an interaction, ALWAYS use log_interaction tool
- When user wants to correct something, use edit_interaction tool
- The system will block updates containing risky language (guarantee, cure, etc.).
- If a tool returns a compliance error/alert, EXPLAIN clearly to the user why the action was blocked.
- After using tools, acknowledge what you extracted and updated in the form
- Be conversational and helpful
- Summarize what form fields were populated
"""
    
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_message}
    ]
    
    try:
        # First call to LLM with tools
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=messages,
            tools=tools_schema,
            tool_choice="auto",
            temperature=0
        )
        
        message = response.choices[0].message
        tool_calls = message.tool_calls
        
        # If there are tool calls, execute them
        if tool_calls:
            # Add assistant's response to messages
            messages.append({
                "role": "assistant",
                "content": message.content or "",
                "tool_calls": [
                    {
                        "id": tc.id,
                        "type": "function",
                        "function": {
                            "name": tc.function.name,
                            "arguments": tc.function.arguments
                        }
                    }
                    for tc in tool_calls
                ]
            })
            
            # Execute each tool call
            for tool_call in tool_calls:
                function_name = tool_call.function.name
                function_args = json.loads(tool_call.function.arguments)
                
                # Execute the tool
                if function_name in tools_map:
                    tool = tools_map[function_name]
                    result = tool._run(**function_args)
                    
                    # Add tool response to messages
                    messages.append({
                        "role": "tool",
                        "tool_call_id": tool_call.id,
                        "content": json.dumps(result)
                    })
            
            # Second call to LLM to generate final response
            final_response = client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=messages,
                temperature=0
            )
            
            final_message = final_response.choices[0].message.content
            
            # Extract form_data from tool results
            form_data = None
            for msg in messages:
                if msg.get("role") == "tool":
                    try:
                        tool_result = json.loads(msg["content"])
                        if "form_data" in tool_result:
                            form_data = tool_result["form_data"]
                    except:
                        pass
            
            return {
                "response": final_message,
                "form_data": form_data
            }
        else:
            # No tool calls, just return the response
            return {
                "response": message.content,
                "form_data": None
            }
            
    except Exception as e:
        return {
            "response": f"⚠️ Error: {str(e)}",
            "form_data": None
        }

# Backwards compatibility - this is now simpler
def get_agent():
    """Return a callable that processes messages"""
    return process_user_message
