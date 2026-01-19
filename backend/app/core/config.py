import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    # Calculate absolute path to .env file
    # This handles cases where uvicorn is started from different directories
    _env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
    model_config = SettingsConfigDict(case_sensitive=True, env_file=_env_file, env_file_encoding='utf-8')
    
    PROJECT_NAME: str = "AI HCP CRM"
    API_V1_STR: str = "/api/v1"
    
    # Database
    DATABASE_URL: str = "sqlite:///./crm.db"
    
    # LLM
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # Debug print to verify loading
        if self.GROQ_API_KEY:
             print(f"DEBUG: Config loaded GROQ_API_KEY: {self.GROQ_API_KEY[:5]}...")
        else:
             print("DEBUG: Config loaded EMPTY GROQ_API_KEY")

@lru_cache()
def get_settings():
    return Settings()
