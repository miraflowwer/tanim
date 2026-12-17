from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Query
from fastapi.responses import FileResponse

from backend.shared.data import DATA, quarters
from backend.shared.db import connect, rows
from backend.shared.seasonality import history
from backend.shared.validation import Plan, validate_plan

router = APIRouter(prefix="/api", tags=["supply"])


@router.get("/geographies")
def list_geographies(q: Annotated[str, Query(max_length=100)] = ""):
    with connect() as db:
        places = rows(
            db,
            """SELECT m.id,m.name || ', ' || p.name name,m.region,m.parent FROM places m JOIN
                places p ON m.parent=p.id WHERE m.level='municipality_city' ORDER BY m.name""",
        )
        return dict(
            places=[p for p in places if q.casefold() in p["name"].casefold()],
            areas=rows(
                db,
                """SELECT id,name FROM places WHERE level IN ('region','province') ORDER BY level
                DESC,name""",
            ),
            coverage=rows(
                db,
                """SELECT DISTINCT geo,crop FROM observations
                WHERE value IS NOT NULL AND (kind != 'price' OR (year>=2024 AND value>0))""",
            ),
        )


@router.get("/map-geometry")
def map_geometry():
    path = DATA / "geometry/luzon-regions.display.geojson"
    path.stat()
    return FileResponse(path, media_type="application/geo+json")


@router.get("/supply-map")
def supply_map(crop: str = "purple_yam", quarter: str = ""):
    quarter = quarter or quarters()[0]
    with connect() as db:
        validate_plan(
            db, Plan(crop=crop, quarter=quarter, place="mun_1401110000", area=Decimal("1.0"))
        )
        regions = []
        for r in db.execute("SELECT id FROM places WHERE level='region' ORDER BY id"):
            total = db.execute(
                """SELECT coalesce(sum(units),0) FROM plans JOIN places ON places.id=plans.place
                WHERE region=? AND crop=? AND quarter=?""",
                (r[0], crop, quarter),
            ).fetchone()[0]
            regions.append(dict(**history(db, r[0], crop, int(quarter[1])), local=total / 10))
        return dict(regions=regions)
