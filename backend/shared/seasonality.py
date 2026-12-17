from collections import defaultdict
from statistics import median, quantiles

from fastapi import HTTPException

from .data import META


def change(value, prev):
    if value is not None and prev:
        return round((value / prev - 1) * 100, 2)


def profile(db, geo, crop, q):
    series = defaultdict(dict)
    for r in db.execute(
        "SELECT * FROM observations WHERE geo=? AND crop=? ORDER BY year,period", (geo, crop)
    ):
        series[r["kind"], r["commodity"], r["source"]][r["year"], r["period"]] = r["value"]
    output = []
    for (kind, name, source), points in series.items():
        price = kind == "price"
        periods = range(q * 3 - 2, q * 3 + 1) if price else [q]
        years = sorted({y for y, n in points if n in periods and (not price or y >= 2024)})
        history = []
        values = {}
        shares = []
        for y in years:
            cells = [points.get((y, n)) for n in periods]
            complete = all(x is not None and (not price or x > 0) for x in cells)
            value = round(sum(cells) / len(cells), 2) if complete else None
            values[y] = value
            annual = [points.get((y, i)) for i in range(1, 5)]
            if kind == "production" and None not in annual and sum(annual):
                shares.append(round(100 * value / sum(annual), 2))
            history.append(
                dict(year=y, value=value, cells=cells, change=change(value, values.get(y - 1)))
            )
        usable = [h for h in history if h["value"] is not None][-5:]
        nums = [h["value"] for h in usable]
        stats = {}
        if len(nums) >= 3:
            lo, mid, hi = quantiles(nums, n=4, method="inclusive")
            stats = dict(
                median=round(mid, 2),
                low=min(nums),
                high=max(nums),
                variability=round(100 * (hi - lo) / mid, 2) if mid else None,
            )
        latest = None
        if price:
            for (y, n), v in sorted(points.items(), reverse=True):
                if y >= 2024 and v:
                    latest = dict(
                        year=y,
                        month=n,
                        value=v,
                        change=change(v, points.get((y - 1, n))) if y > 2024 else None,
                    )
                    break
        output.append(
            dict(
                kind=kind,
                name=name,
                source=source,
                history=history,
                stats=stats,
                latest=latest,
                share=median(shares[-5:]) if len(shares) >= 3 else None,
                status="available"
                if stats
                else "partial"
                if any(x is not None and (not price or x > 0) for h in history for x in h["cells"])
                else "no_data",
            )
        )
    return output


def history(db, geo, crop, q):
    g = db.execute(
        "SELECT id,name,level FROM places WHERE id=? AND level IN ('region','province')", (geo,)
    ).fetchone()
    if not g:
        raise HTTPException(422, "Unknown geography")
    return dict(
        **dict(g),
        series=profile(db, geo, crop, q),
        q=q,
        version=META["version"],
        retrieved=META["retrieved"],
    )
