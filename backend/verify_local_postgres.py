"""Exercise PostgreSQL in a disposable, loopback-only Docker container.

Requires the official postgres:18 image and an available Docker engine. Never
mounts the user's database. The container and temporary data are removed on exit.
"""
import json
import os
import secrets
import subprocess
import sys
import time
import uuid
from pathlib import Path
from datetime import datetime, timezone


def command(args, **kwargs):
    return subprocess.run(args, check=True, capture_output=True, text=True, timeout=180, **kwargs)


def main():
    name = 'prepvault-qa-' + uuid.uuid4().hex[:12]
    password = secrets.token_hex(24)
    env = {**os.environ, 'POSTGRES_PASSWORD': password}
    created = False
    report = {'started_at': datetime.now(timezone.utc).isoformat(), 'image': 'postgres:18', 'status': 'failed'}
    try:
        command(['docker', 'run', '--detach', '--rm', '--name', name,
                 '--publish', '127.0.0.1::5432', '--tmpfs', '/var/lib/postgresql',
                 '--env', 'POSTGRES_PASSWORD', 'postgres:18'], env=env)
        created = True
        details = json.loads(command(['docker', 'inspect', name]).stdout)[0]
        port = details['NetworkSettings']['Ports']['5432/tcp'][0]['HostPort']
        for _ in range(45):
            probe = subprocess.run(['docker', 'exec', name, 'pg_isready', '-U', 'postgres'], capture_output=True, timeout=10)
            if probe.returncode == 0:
                break
            time.sleep(1)
        else:
            raise RuntimeError('PostgreSQL did not become ready within 45 seconds.')
        report['server_version'] = command(['docker', 'exec', name, 'psql', '-U', 'postgres', '-Atc', 'SHOW server_version']).stdout.strip()
        test_env = {**os.environ, 'POSTGRES_TEST_URL': f'postgresql://postgres:{password}@127.0.0.1:{port}/postgres',
                    'POSTGRES_QA_CONTAINER': name}
        result = subprocess.run([sys.executable, 'verify_postgres.py'], cwd=Path(__file__).parent,
                                env=test_env, capture_output=True, text=True, timeout=180)
        # Connection secrets must not appear in either logs or the saved report.
        output = (result.stdout + result.stderr).replace(password, '[REDACTED]')
        report.update(status='passed' if result.returncode == 0 else 'failed', output=output)
        print(output)
        if result.returncode:
            raise RuntimeError('PostgreSQL verification failed; see the report.')
    finally:
        if created:
            cleanup = subprocess.run(['docker', 'stop', '--time', '5', name], capture_output=True, text=True, timeout=30)
            report['container_removed'] = cleanup.returncode == 0
        target = Path(__file__).resolve().parent.parent / 'docs' / 'postgres-validation.json'
        target.write_text(json.dumps(report, indent=2), encoding='utf-8')
        print(f'Report: {target}')


if __name__ == '__main__':
    main()
