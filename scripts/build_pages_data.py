#!/usr/bin/env python3
"""Build static JSON data and GeoJSON assets for GitHub Pages deployment."""

from __future__ import annotations

import csv
import hashlib
import json
import shutil
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SNAP = DATA / "snapshots"
OUT = ROOT / "frontend" / "public" / "static-data"


def _fix_mojibake(text: str) -> str:
    name = text.strip()
    if "Ã" in name:
        return name.encode("latin1").decode()
    return name


def _load_csv(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf8") as f:
        return list(csv.DictReader(f))


def build() -> tuple[Path, Path]:
    manifest = json.loads((SNAP / "manifest.json").read_text(encoding="utf8"))
    raw_obs = (SNAP / "observations.jsonl").read_bytes()
    if hashlib.sha256(raw_obs).hexdigest() != manifest["sha256"]:
        raise ValueError("Invalid snapshot checksum")

    observations: dict[str, list[list[object]]] = defaultdict(list)
    crop_indicators: dict[str, set[str]] = defaultdict(set)
    coverage_pairs: set[tuple[str, str]] = set()

    for line in raw_obs.splitlines():
        if not line:
            continue
        geo, crop, kind, commodity, year, period, value, _flag, source = json.loads(line)
        observations[f"{geo}|{crop}"].append([kind, commodity, source, year, period, value])
        if value is not None:
            crop_indicators[crop].add(kind)
            if kind != "price" or (year >= 2024 and value > 0):
                coverage_pairs.add((geo, crop))

    for rows in observations.values():
        rows.sort(key=lambda r: (r[3], r[4]))

    crops = [
        {
            "id": row["crop_id"],
            "en": row["canonical_name_en"],
            "tl": row["canonical_name_tl"],
            "scientific": row["scientific_name"],
            "indicators": ",".join(sorted(crop_indicators.get(row["crop_id"], set()))),
        }
        for row in _load_csv(DATA / "registry" / "crops.csv")
        if row["active"] == "true"
    ]
    crops.sort(key=lambda c: c["en"])

    geo_rows = _load_csv(DATA / "registry" / "geographies.csv")
    names_by_id = {g["geography_id"]: _fix_mojibake(g["name"]) for g in geo_rows}

    places = []
    areas = []
    for g in geo_rows:
        gid = g["geography_id"]
        level = g["level"]
        name = names_by_id[gid]
        if level == "municipality_city":
            parent_id = g["parent_geography_id"]
            places.append(
                {
                    "id": gid,
                    "name": f"{name}, {names_by_id[parent_id]}",
                    "raw_name": name,
                    "region": "region_" + g["code"][:2] + "00000000",
                    "parent": parent_id,
                }
            )
        elif level in ("region", "province"):
            areas.append({"id": gid, "name": name, "level": level})

    places.sort(key=lambda p: p.pop("raw_name"))
    areas.sort(key=lambda a: (a["level"] != "region", a["name"]))
    coverage = [{"geo": geo, "crop": crop} for geo, crop in sorted(coverage_pairs)]

    bundle = {
        "meta": manifest,
        "crops": crops,
        "places": places,
        "areas": areas,
        "coverage": coverage,
        "observations": dict(observations),
    }

    OUT.mkdir(parents=True, exist_ok=True)
    bundle_path = OUT / "bundle.json"
    bundle_path.write_text(
        json.dumps(bundle, ensure_ascii=False, separators=(",", ":")),
        encoding="utf8",
    )

    geojson_src = DATA / "geometry" / "luzon-regions.display.geojson"
    geojson_dst = OUT / "luzon-regions.display.geojson"
    shutil.copy2(geojson_src, geojson_dst)
    return bundle_path, geojson_dst


if __name__ == "__main__":
    bundle_file, geojson_file = build()
    print(f"Wrote {bundle_file} ({bundle_file.stat().st_size} bytes)")
    print(f"Copied {geojson_file} ({geojson_file.stat().st_size} bytes)")
