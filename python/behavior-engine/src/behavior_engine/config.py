from __future__ import annotations

from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

from behavior_engine import _constants as C


class EngineSettings(BaseSettings):
    """Runtime configuration and hyperparameters (env vars or .env)."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = Field(default="sqlite:///./behavior_engine.db")
    alpha_short: float = Field(default=C.DEFAULT_HYPERPARAMETERS["alphaShort"], ge=0.05, le=0.95)
    alpha_base: float = Field(default=C.DEFAULT_HYPERPARAMETERS["alphaBase"], ge=0.01, le=0.5)
    drift_window: int = Field(default=C.DEFAULT_HYPERPARAMETERS["driftWindow"], ge=2, le=20)
    laplace_lambda: float = Field(default=C.DEFAULT_HYPERPARAMETERS["laplaceLambda"], ge=0.05, le=10.0)
    #: Comma-separated API keys; when empty the API is unauthenticated (local use only).
    api_keys: str = Field(default="")

    def api_key_list(self) -> List[str]:
        return [k.strip() for k in self.api_keys.split(",") if k.strip()]
