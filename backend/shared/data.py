import csv
import hashlib
import json
from datetime import date
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "data"
SNAP = DATA / "snapshots"
META = json.loads((SNAP / "manifest.json").read_text(encoding="utf8"))


def quarters():
    now = date.today()
    start = now.year * 4 + (now.month - 1) // 3
    return [f"Q{i % 4 + 1} {i // 4}" for i in range(start, start + 8)]


def registry(name):
    with (DATA / "registry" / f"{name}.csv").open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def seed(db):
    for c in registry("crops"):
        if c["active"] == "true":
            db.execute(
                "INSERT INTO crops VALUES (?,?,?,?)",
                (
                    c["crop_id"],
                    c["canonical_name_en"],
                    c["canonical_name_tl"],
                    c["scientific_name"],
                ),
            )
    for g in registry("geographies"):
        name = g["name"].strip()
        if "Ã" in name:
            name = name.encode("latin1").decode()
        db.execute(
            "INSERT INTO places VALUES (?,?,?,?,?)",
            (
                g["geography_id"],
                name,
                g["level"],
                g["parent_geography_id"],
                "region_" + g["code"][:2] + "00000000",
            ),
        )


def install(db):
    raw = (SNAP / "observations.jsonl").read_bytes()
    if hashlib.sha256(raw).hexdigest() != META["sha256"]:
        raise ValueError("Invalid snapshot checksum")
    db.execute("DELETE FROM observations")
    db.executemany(
        "INSERT INTO observations VALUES (?,?,?,?,?,?,?,?,?)", map(json.loads, raw.splitlines())
    )
    db.execute(
        "INSERT OR REPLACE INTO dataset_versions VALUES (?,?)", (META["version"], json.dumps(META))
    )
