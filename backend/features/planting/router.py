from fastapi import APIRouter, HTTPException

from backend.shared.db import connect, rows
from backend.shared.seasonality import history, profile
from backend.shared.validation import Plan, local_result, validate_plan

router = APIRouter(prefix="/api", tags=["planting"])


@router.post("/analysis")
def analyze_plan(plan: Plan):
    with connect() as db:
        validate_plan(db, plan)
        geo = db.execute("SELECT parent FROM places WHERE id=?", (plan.place,)).fetchone()[0]
        q = int(plan.quarter[1])
        totals = {
            r[0]: r[1]
            for r in db.execute(
                "SELECT crop,sum(units) FROM plans WHERE place=? AND quarter=? GROUP BY crop",
                (plan.place, plan.quarter),
            )
        }
        current = totals.get(plan.crop, 0)
        comparisons = []
        for row in db.execute(
            "SELECT DISTINCT crop FROM observations WHERE geo=? AND crop!=?", (geo, plan.crop)
        ):
            crop = row[0]
            data = profile(db, geo, crop, q)
            production = next(
                (x["stats"].get("median") for x in data if x["kind"] == "production"), None
            )
            for x in data:
                if x["kind"] == "price" and (production is not None or x["latest"]):
                    comparisons.append(
                        dict(
                            crop=crop,
                            name=x["name"],
                            area=totals.get(crop, 0) / 10,
                            price=x["stats"].get("median"),
                            variation=x["stats"].get("variability"),
                            production=production,
                        )
                    )
        return dict(
            **history(db, geo, plan.crop, q),
            current=current / 10,
            projected=(current + int(plan.area * 10)) / 10,
            comparisons=comparisons,
        )


@router.get("/plans")
def list_plans():
    with connect() as db:
        return local_result(
            plans=rows(
                db,
                """SELECT id,place,quarter,crop,units/10.0 area,
                member FROM plans ORDER BY id DESC""",
            )
        )


@router.post("/plans", status_code=201)
def register_plan(plan: Plan):
    with connect() as db:
        validate_plan(db, plan)
        cur = db.execute(
            """INSERT INTO plans(place,quarter,crop,units,member)
            VALUES (?,?,?,?,'local')""",
            (plan.place, plan.quarter, plan.crop, int(plan.area * 10)),
        )
        return local_result(id=cur.lastrowid)


@router.delete("/plans/{plan_id}")
def delete_plan(plan_id: int):
    with connect() as db:
        if (
            not 0 < plan_id < 2**63
            or not db.execute("DELETE FROM plans WHERE id=?", (plan_id,)).rowcount
        ):
            raise HTTPException(404, "Unknown plan")
        return local_result(deleted=plan_id)
