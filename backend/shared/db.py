import os
import sqlite3
from contextlib import closing, contextmanager

from .data import DATA, META, install, seed

VERSION = 2
SCHEMA = [
    "CREATE TABLE crops(id TEXT PRIMARY KEY,en TEXT,tl TEXT,scientific TEXT)",
    "CREATE TABLE places(id TEXT PRIMARY KEY,name TEXT,level TEXT,parent TEXT,region TEXT)",
    """CREATE TABLE observations(geo TEXT REFERENCES places,crop TEXT REFERENCES crops,
    kind TEXT,commodity TEXT,year INTEGER,period INTEGER,value REAL CHECK(value>=0),
    flag TEXT,source TEXT,PRIMARY KEY(geo,crop,kind,commodity,year,period)) WITHOUT ROWID""",
    "CREATE TABLE dataset_versions(version TEXT PRIMARY KEY,manifest TEXT)",
    """CREATE TABLE plans(id INTEGER PRIMARY KEY,place TEXT REFERENCES places,quarter TEXT,
       crop TEXT REFERENCES crops,units INTEGER CHECK(units BETWEEN 1 AND 500),member TEXT)""",
    "CREATE INDEX plan_group ON plans(place,quarter,crop)",
]


@contextmanager
def connect():
    with closing(sqlite3.connect(os.getenv("TANIM_DB_PATH", DATA / "tanim.db"))) as db, db:
        db.execute("PRAGMA busy_timeout=5000")
        if db.execute("PRAGMA database_list").fetchone()[2]:
            db.execute("PRAGMA journal_mode=WAL")
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("BEGIN")
        yield db


def rows(db, sql, args=()):
    return [dict(r) for r in db.execute(sql, args)]


def initialize():
    with connect() as db:
        version = db.execute("PRAGMA user_version").fetchone()[0]
        if version > VERSION:
            raise RuntimeError("Newer database version")
        if version == 1:
            path = db.execute("PRAGMA database_list").fetchone()[2]
            if path:
                import tempfile

                with (
                    tempfile.NamedTemporaryFile(
                        dir=os.path.dirname(path),
                        prefix="tanim-v1-",
                        suffix=".backup",
                        delete=False,
                    ) as f,
                    closing(sqlite3.connect(f.name)) as backup,
                ):
                    db.backup(backup)
            db.execute("DELETE FROM plans WHERE member IS NOT 'local'")
            db.execute("DROP TABLE context")
            db.execute("DROP TABLE windows")
            for sql in SCHEMA[2:4]:
                db.execute(sql)
        elif not version:
            for sql in SCHEMA:
                db.execute(sql)
            seed(db)
        latest = db.execute(
            "SELECT version FROM dataset_versions ORDER BY rowid DESC LIMIT 1"
        ).fetchone()
        if latest is None or latest[0] != META["version"]:
            install(db)
        db.execute(f"PRAGMA user_version={VERSION}")
