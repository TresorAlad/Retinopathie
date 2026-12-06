"""Applique les migrations SQL versionnées (dossier scripts/migrations/)."""

from __future__ import annotations

import os
import sys
from pathlib import Path

from sqlalchemy import create_engine, text

MIGRATIONS_DIR = Path(__file__).resolve().parent / "migrations"


def _ensure_migrations_table(conn) -> None:
    conn.execute(
        text(
            """
            CREATE TABLE IF NOT EXISTS schema_migrations (
                filename VARCHAR(255) PRIMARY KEY,
                applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
    )


def _is_applied(conn, filename: str) -> bool:
    row = conn.execute(
        text("SELECT 1 FROM schema_migrations WHERE filename = :name"),
        {"name": filename},
    ).first()
    return row is not None


def main() -> int:
    database_url = os.getenv("DATABASE_URL", "").strip()
    if not database_url:
        print("DATABASE_URL manquant.", file=sys.stderr)
        return 1

    files = sorted(MIGRATIONS_DIR.glob("*.sql"))
    if not files:
        print("Aucune migration trouvée.", file=sys.stderr)
        return 1

    engine = create_engine(database_url)
    with engine.begin() as conn:
        _ensure_migrations_table(conn)

    for path in files:
        with engine.begin() as conn:
            if _is_applied(conn, path.name):
                print(f"Déjà appliqué : {path.name}")
                continue
            sql = path.read_text(encoding="utf-8")
            print(f"Application de {path.name}…")
            conn.execute(text(sql))
            conn.execute(
                text(
                    "INSERT INTO schema_migrations (filename) VALUES (:name)"
                ),
                {"name": path.name},
            )
            print("  OK")

    print("Migrations terminées.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())