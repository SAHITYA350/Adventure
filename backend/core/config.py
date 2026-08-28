from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import field_validator
import os
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    API_PREFIX: str = "/api"
    DEBUG: bool = True

    DATABASE_URL: Optional[str] = None

    ALLOWED_ORIGINS: str = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://localhost:8000"

    GROQ_API_KEY: Optional[str] = None
    DEFAULT_GROQ_MODEL: str = "llama-3.3-70b-versatile"
    OPENAI_API_KEY: Optional[str] = None

    def __init__(self, **values):
        super().__init__(**values)
        
        # Determine database URL
        env_db_url = os.getenv("DATABASE_URL")
        if env_db_url:
            # Fix Render postgres:// to postgresql://
            if env_db_url.startswith("postgres://"):
                env_db_url = env_db_url.replace("postgres://", "postgresql://", 1)
            self.DATABASE_URL = env_db_url
        else:
            db_host = os.getenv("DB_HOST")
            if db_host:
                db_user = os.getenv("DB_USER", "postgres")
                db_password = os.getenv("DB_PASSWORD", "")
                db_port = os.getenv("DB_PORT", "5432")
                db_name = os.getenv("DB_NAME", "postgres")
                self.DATABASE_URL = f"postgresql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"
            else:
                # Default SQLite database for instant zero-config local run
                self.DATABASE_URL = "sqlite:///./database.db"

        # Check Groq API Key
        if not self.GROQ_API_KEY:
            self.GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

    @field_validator("ALLOWED_ORIGINS")
    def parse_allowed_origins(cls, v: str) -> List[str]:
        if not v:
            return ["*"]
        if isinstance(v, list):
            return v
        return [origin.strip() for origin in v.split(",") if origin.strip()]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False
        extra = "ignore"


settings = Settings()