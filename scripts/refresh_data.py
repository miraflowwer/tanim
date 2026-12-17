"""Build an offline OpenSTAT release. Run from the repository root."""

import csv
import hashlib
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from decimal import Decimal
from pathlib import Path

out = Path("data/snapshots")
today = date.today()


def registry(name):
    with open(f"data/registry/{name}.csv", encoding="utf8") as f:
        return list(csv.DictReader(f))


places = {
    g["name"].casefold(): g["geography_id"]
    for g in registry("geographies")
    if g["level"] in ("region", "province")
}
mapping = registry("psa_commodity_mapping")
tables = {
    "2E/CS/0082E4EVCP3": "production",
    "2E/CS/0112E4EAHM3": "area",
    **{f"2M/NFG/0032M4AFN0{i}": "price" for i in (2, 4, 5, 6)},
}


def download(table):
    kind = tables[table]
    price = kind == "price"
    url = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/" + table + ".px"

    def fetch(*args):
        raw = subprocess.check_output(
            ["curl", "-fsS", "--max-time", "12", "--retry", "2", url, *args]
        )
        return json.loads(raw.decode("utf-8-sig"))

    meta = fetch()
    labels = {
        v["code"]: dict(zip(v["values"], v["valueTexts"], strict=True)) for v in meta["variables"]
    }
    field = "Commodity" if price else "Crop"
    commodities = {
        name: r["crop"]
        for r in mapping
        if not price or table.endswith(r["price_table"])
        for name in (r["prices"].split("|") if price else [r["commodity"]])
    }
    months = "January February March April May June July August September October November December"
    periods = months.split() if price else [f"Quarter{i}" for i in range(1, 5)]
    geo = {
        k: places[v.lstrip(".").casefold()]
        for k, v in labels["Geolocation"].items()
        if v.lstrip(".").casefold() in places
    }
    years = [y for y in labels["Year"].values() if 2020 <= int(y) <= today.year]
    query = []
    for col, items in [
        (field, commodities),
        ("Geolocation", [labels["Geolocation"][k] for k in geo]),
        ("Year", years),
        ("Period", periods),
    ]:
        ids = [k for k, v in labels[col].items() if v in items]
        if len(ids) != len(items) or not ids:
            raise ValueError((table, col, set(items) - set(labels[col].values())))
        query.append(dict(code=col, selection=dict(filter="item", values=ids)))
    if len(set(geo.values())) < 44:
        raise ValueError((table, set(places.values()) - set(geo.values())))
    data = fetch(
        "-H",
        "Content-Type: application/json",
        "--data",
        json.dumps(dict(query=query, response={"format": "json"})),
    )
    fields = [v["code"] for v in data["columns"] if v["type"] != "c"]
    result = {}
    for row in data["data"]:
        keys = dict(zip(fields, row["key"], strict=True))

        def label(col, keys=keys):
            return labels[col][keys[col]]

        name = label(field)
        n = periods.index(label("Period")) + 1
        year = int(label("Year"))
        if (year, n if price else n * 3) >= (today.year, today.month):
            continue
        raw = row["values"][0]
        if raw in ("..", "...", "-", "", ":", "*", "x", "..a", "—"):
            val = None
        else:
            val = float(Decimal(raw))
            if not 0 <= val < 1e12:
                raise ValueError(raw)
        key = (geo[keys["Geolocation"]], commodities[name], kind, name, year, n)
        if key in result:
            raise ValueError(key)
        result[key] = [val, raw if val is None else "", table]
    return result


with ThreadPoolExecutor(3) as pool:
    rows = {k: v for batch in pool.map(download, tables) for k, v in batch.items()}


def counts(records):
    totals = {}
    for _geo, crop, kind, name, _y, _n, val, *_ in records:
        if val is not None:
            key = crop + "/" + kind + "/" + name
            totals[key] = totals.get(key, 0) + 1
    return totals


records = [[*k, *v] for k, v in sorted(rows.items())]
coverage = counts(records)
print(coverage)
expected_series = sum(2 + len(r["prices"].split("|")) for r in mapping)
if len(coverage) != expected_series:
    raise ValueError(
        f"Incomplete commodity coverage: got {len(coverage)}, expected {expected_series}"
    )
file = out / "observations.jsonl"
if file.exists():
    previous = [json.loads(line) for line in file.read_text().splitlines()]
    for record in previous:
        key = tuple(record[:6])
        if key not in rows or (record[6] is not None and rows[key][0] is None):
            raise ValueError(f"Observation lost: {key}")
    old = counts(previous)
    for k, v in old.items():
        if coverage.get(k, 0) < v:
            raise ValueError(f"Coverage loss: {k}")
content = "".join(
    json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n" for r in records
).encode()
digest = hashlib.sha256(content).hexdigest()
if file.exists() and file.read_bytes() == content:
    raise SystemExit(0)
manifest = dict(
    version=digest[:12],
    sha256=digest,
    retrieved=today.isoformat(),
    coverage=coverage,
    sources={
        t: "https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__" + t.replace("/", "__", 1) + ".px/"
        for t in tables
    },
)
file.write_bytes(content)
(out / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
