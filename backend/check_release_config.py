"""Read-only configuration checks. Never prints secret values or claims deployment passed."""
import json
import os
from urllib.parse import urlparse


def checks(env):
    secret = env.get('SECRET_KEY', '')
    origins = [s.strip() for s in env.get('ALLOWED_ORIGINS', '').split(',') if s.strip()]
    return {
        'production_mode': env.get('ENVIRONMENT', '').lower() == 'production',
        'private_signing_key': len(secret) >= 32 and 'change-in-prod' not in secret and not secret.startswith('prep-vault-pk-super-secret'),
        'administrator_configured': bool(env.get('ADMIN_PHONE') and len(env.get('ADMIN_PASSWORD', '')) >= 12),
        'postgres_database_configured': env.get('DATABASE_URL', '').startswith(('postgres://', 'postgresql://', 'postgresql+')),
        'explicit_https_origins': bool(origins) and all(urlparse(s).scheme == 'https' and urlparse(s).hostname not in (None, 'localhost', '127.0.0.1', '*') and urlparse(s).path in ('', '/') for s in origins),
        'merchant_configured': bool(env.get('MERCHANT_TITLE') and any(env.get(k) for k in ('JAZZCASH_NUMBER', 'EASYPAISA_NUMBER', 'RAAST_ID', 'RAAST_IBAN'))),
        'demo_creation_disabled': env.get('ENABLE_DEMO_ACCOUNTS', '').lower() not in ('1', 'true', 'yes'),
    }


if __name__ == '__main__':
    result = checks(os.environ)
    print(json.dumps({'checks': result, 'all_passed': all(result.values()),
        'note': 'Configuration checks only. Verify merchant ownership, existing demo accounts, academic approval, staging payments, HTTPS and managed restore separately.'}, indent=2))
    raise SystemExit(0 if all(result.values()) else 1)
