from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    api_title: str = "Nepal Oral Backbone API"
    api_version: str = "0.1.0"
    # Shared secret for write/upload (demo). Leave empty to allow open local dev.
    api_key: str = ""
    data_dir: Path = Path(__file__).resolve().parents[1] / "data"
    max_upload_bytes: int = 25 * 1024 * 1024  # 25 MB
    cors_origins: str = "*"


settings = Settings()
settings.data_dir.mkdir(parents=True, exist_ok=True)
(settings.data_dir / "audio").mkdir(parents=True, exist_ok=True)
(settings.data_dir / "meta").mkdir(parents=True, exist_ok=True)
