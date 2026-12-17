"""Build the display layer with shapely==2.1.2. Never use it for geocoding."""
import gzip
import json
from pathlib import Path

from shapely import get_parts, orient_polygons, set_precision
from shapely.geometry import MultiPolygon, mapping, shape

folder = Path(__file__).resolve().parents[1] / "data/geometry"
source = json.loads((folder / "luzon-regions.geojson").read_text())
assert len({f["properties"]["geography_id"] for f in source["features"]}) == 8
# Omit subpixel islets at the overview scale. Keep each region's largest landmass.
regions = []
for feature in source["features"]:
    parts = sorted(get_parts(shape(feature["geometry"])), key=lambda p: -p.area)
    regions.append(MultiPolygon([p for p in parts if p == parts[0] or p.area >= 0.002]))

for mills in range(8, 51):
    for feature, region in zip(source["features"], regions, strict=True):
        reduced = set_precision(region.simplify(mills / 1000), 0.001)
        assert reduced.is_valid and not reduced.is_empty
        feature["geometry"] = mapping(orient_polygons(reduced))
    payload = json.dumps(source, separators=(",", ":")).encode()
    compressed = len(gzip.compress(payload))
    if len(payload) <= 40000 and compressed <= 18000:
        (folder / "luzon-regions.display.geojson").write_bytes(payload)
        print(mills, len(payload), compressed)
        break
else:
    raise ValueError("Display geometry exceeds transfer budget")
