from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", extra="ignore")

    openai_api_key: str = ""
    openai_chat_model: str = "gpt-4o-mini"
    openai_embedding_model: str = "text-embedding-3-large"

    content_dir: Path = ROOT.parent / "content"
    cache_dir: Path = ROOT / ".cache"

    # Many phones in India share one address, so the per-address limit is generous.
    # The daily cap and a spending limit on the OpenAI account guard the cost.
    questions_per_window: int = 40
    window_seconds: int = 600
    questions_per_day: int = 2000

    # How many proxies the host puts in front of this service. Most hosts add one.
    # With 0 the X-Forwarded-For header is ignored, because anyone can write it.
    trusted_proxies: int = 0
    # A header that the host itself always overwrites with the caller's address. It is used before the setting above.
    # On Render this is cf-connecting-ip.
    client_ip_header: str = ""

    # Only web pages are subject to CORS. The phone apps are not.
    cors_origins: list[str] = ["http://localhost:8081"]


settings = Settings()
