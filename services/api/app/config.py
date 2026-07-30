from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    api_title: str = "Nepal Oral Backbone API"
    api_version: str = "0.3.0"

    # Platform-level key (optional). If set, grants admin across orgs.
    api_key: str = ""

    # When True and no keys configured, allow open local access as demo-org admin.
    open_local_dev: bool = True

    # Seed key for demo-org on first boot (shown in logs once). Override in .env.
    demo_org_api_key: str = "demo-local-key"

    data_dir: Path = Path(__file__).resolve().parents[1] / "data"
    max_upload_bytes: int = 25 * 1024 * 1024  # 25 MB
    cors_origins: str = "*"

    # Storage: local | s3
    storage_backend: str = "local"
    s3_endpoint_url: str = ""
    s3_region: str = "auto"
    s3_bucket: str = ""
    s3_access_key: str = ""
    s3_secret_key: str = ""
    s3_prefix: str = "nepal-oral/"


settings = Settings()
settings.data_dir.mkdir(parents=True, exist_ok=True)
(settings.data_dir / "audio").mkdir(parents=True, exist_ok=True)
(settings.data_dir / "meta").mkdir(parents=True, exist_ok=True)
(settings.data_dir / "orgs").mkdir(parents=True, exist_ok=True)
(settings.data_dir / "packs").mkdir(parents=True, exist_ok=True)
