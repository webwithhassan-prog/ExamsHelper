"""Create a consistent SQLite backup and restore it into an isolated temporary file.

Never overwrites the source or an existing destination. Row fingerprints are
compared in memory; only counts and the backup checksum are written to the report.
"""
import argparse
import hashlib
import json
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path
from datetime import datetime, timezone


def fingerprints(connection):
    result = {}
    names = connection.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").fetchall()
    for (name,) in names:
        quoted = '"' + name.replace('"', '""') + '"'
        hashes = sorted(hashlib.sha256(repr(tuple(row)).encode()).hexdigest()
                        for row in connection.execute(f'SELECT * FROM {quoted}'))
        result[name] = (len(hashes), hashlib.sha256(''.join(hashes).encode()).hexdigest())
    return result


def verify_backup(source, destination):
    source, destination = Path(source).resolve(strict=True), Path(destination).resolve()
    if destination == source or destination.exists():
        raise ValueError('Backup destination must be a new file distinct from the source.')
    destination.parent.mkdir(parents=True, exist_ok=True)
    # Exclusive reservation prevents overwriting even if another job races us.
    with destination.open('xb'):
        pass
    with closing(sqlite3.connect(source.as_uri() + '?mode=ro', uri=True)) as original:
        with closing(sqlite3.connect(destination)) as backup:
            original.backup(backup)
    with closing(sqlite3.connect(destination.as_uri() + '?mode=ro', uri=True)) as backup:
        if backup.execute('PRAGMA integrity_check').fetchall() != [('ok',)]:
            raise RuntimeError('Backup integrity check failed.')
        expected = fingerprints(backup)
        with tempfile.TemporaryDirectory(prefix='prepvault-restore-') as temp:
            with closing(sqlite3.connect(str(Path(temp) / 'restored.db'))) as restored:
                backup.backup(restored)
                if restored.execute('PRAGMA integrity_check').fetchall() != [('ok',)]:
                    raise RuntimeError('Restored integrity check failed.')
                if fingerprints(restored) != expected:
                    raise RuntimeError('Restored table contents differ from the backup.')
    report = {'verified_at': datetime.now(timezone.utc).isoformat(), 'source': str(source),
              'backup': str(destination), 'sha256': hashlib.sha256(destination.read_bytes()).hexdigest(),
              'restore_integrity': 'ok', 'all_table_contents_match': True,
              'tables': {name: entry[0] for name, entry in expected.items()}}
    report_path = destination.with_suffix('.verification.json')
    with report_path.open('x', encoding='utf-8') as stream:
        json.dump(report, stream, indent=2)
    return report_path


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', required=True)
    parser.add_argument('--destination', required=True)
    args = parser.parse_args()
    print(verify_backup(args.source, args.destination))
