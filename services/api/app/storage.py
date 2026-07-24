from __future__ import annotations

from pathlib import Path
from typing import Protocol

from app.config import settings


class ObjectStorage(Protocol):
    def put_bytes(self, key: str, data: bytes, content_type: str) -> str:
        """Store object; return storage key."""

    def exists(self, key: str) -> bool: ...

    def local_path(self, key: str) -> Path | None:
        """If backend is local, path for FileResponse; else None."""

    def get_bytes(self, key: str) -> bytes: ...


class LocalStorage:
    def __init__(self, root: Path) -> None:
        self.root = root
        self.root.mkdir(parents=True, exist_ok=True)

    def put_bytes(self, key: str, data: bytes, content_type: str) -> str:
        path = self.root / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return key

    def exists(self, key: str) -> bool:
        return (self.root / key).exists()

    def local_path(self, key: str) -> Path | None:
        path = self.root / key
        return path if path.exists() else None

    def get_bytes(self, key: str) -> bytes:
        return (self.root / key).read_bytes()


class S3Storage:
    def __init__(self) -> None:
        try:
            import boto3
        except ImportError as e:
            raise RuntimeError(
                "boto3 required for S3 storage. pip install boto3"
            ) from e
        if not settings.s3_bucket:
            raise RuntimeError("S3_BUCKET is required when STORAGE_BACKEND=s3")
        kwargs: dict = {
            "aws_access_key_id": settings.s3_access_key or None,
            "aws_secret_access_key": settings.s3_secret_key or None,
            "region_name": settings.s3_region or "auto",
        }
        if settings.s3_endpoint_url:
            kwargs["endpoint_url"] = settings.s3_endpoint_url
        self._client = boto3.client("s3", **kwargs)
        self._bucket = settings.s3_bucket
        self._prefix = settings.s3_prefix.lstrip("/")

    def _full_key(self, key: str) -> str:
        key = key.lstrip("/")
        return f"{self._prefix}{key}" if self._prefix else key

    def put_bytes(self, key: str, data: bytes, content_type: str) -> str:
        full = self._full_key(key)
        self._client.put_object(
            Bucket=self._bucket,
            Key=full,
            Body=data,
            ContentType=content_type,
        )
        return key

    def exists(self, key: str) -> bool:
        full = self._full_key(key)
        try:
            self._client.head_object(Bucket=self._bucket, Key=full)
            return True
        except Exception:
            return False

    def local_path(self, key: str) -> Path | None:
        return None

    def get_bytes(self, key: str) -> bytes:
        full = self._full_key(key)
        obj = self._client.get_object(Bucket=self._bucket, Key=full)
        return obj["Body"].read()


def get_storage() -> ObjectStorage:
    backend = (settings.storage_backend or "local").lower().strip()
    if backend == "s3":
        return S3Storage()
    return LocalStorage(settings.data_dir)
