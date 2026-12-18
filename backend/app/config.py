import os
import secrets
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
from dotenv import load_dotenv
load_dotenv(BACKEND_DIR / ".env")


def _signing_secret():
    value = os.getenv("SECRET_KEY", "").strip()
    if value:
        if len(value) < 32 or value.startswith("prep-vault-pk-super-secret") or "change-in-prod" in value:
            raise RuntimeError("SECRET_KEY must be a private random secret of at least 32 characters.")
        return value
    if os.getenv("ENVIRONMENT", "").lower() == "production" or os.getenv("RENDER"):
        raise RuntimeError("SECRET_KEY is required in production.")
    # Keep development sessions stable across reloads without a public signing key.
    path = Path(os.getenv("LOCALAPPDATA", str(Path.home() / ".local"))) / "PrepVault" / "jwt-secret"
    path.parent.mkdir(parents=True, exist_ok=True)
    try:
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError:
        pass
    else:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            handle.write(secrets.token_urlsafe(64))
    value = path.read_text(encoding="utf-8").strip()
    if len(value) < 32:
        raise RuntimeError("The private development signing key is invalid.")
    return value

class Settings:
    PROJECT_NAME: str = "PrepVault PK"
    PROJECT_DESCRIPTION: str = "Piracy-Protected Academic SaaS for BSN & BS CS Students in Pakistan"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api"
    
    # Security
    SECRET_KEY: str = _signing_secret()
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{(BACKEND_DIR / 'prepvault.db').as_posix()}")
    
    # Pakistani Payment Merchant Details
    JAZZCASH_TITLE: str = os.getenv("MERCHANT_TITLE", "")
    JAZZCASH_NUMBER: str = os.getenv("JAZZCASH_NUMBER", "")
    
    EASYPAISA_TITLE: str = os.getenv("MERCHANT_TITLE", "")
    EASYPAISA_NUMBER: str = os.getenv("EASYPAISA_NUMBER", "")
    
    RAAST_TITLE: str = os.getenv("MERCHANT_TITLE", "")
    RAAST_ID: str = os.getenv("RAAST_ID", "")
    RAAST_IBAN: str = os.getenv("RAAST_IBAN", "")
    
    SUPPORT_WHATSAPP: str = os.getenv("SUPPORT_WHATSAPP", "")

settings = Settings()
