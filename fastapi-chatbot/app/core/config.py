from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "FastAPI Chatbot"
    environment: str = "development"
    database_url: str = "sqlite:///./data/chatbot.db"
    session_ttl_seconds: int = 86400
    allowed_origins: str = "http://localhost:8000,http://127.0.0.1:8000"
    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4o-mini"
    ai_timeout_seconds: float = 30.0

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
