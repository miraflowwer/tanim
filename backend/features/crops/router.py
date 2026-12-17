from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from backend.shared.db import connect, rows
from backend.shared.seasonality import history

router = APIRouter(prefix="/api", tags=["crops"])


@router.get("/crops")
def list_crops():
    with connect() as db:
        return rows(
            db,
            """SELECT c.*,COALESCE(group_concat(DISTINCT o.kind),'') indicators FROM crops c
                LEFT JOIN observations o ON c.id=o.crop AND o.value IS NOT NULL GROUP BY c.id
                ORDER BY c.en""",
        )


@router.get("/crops/{crop_id}")
def crop_detail(
    crop_id: str, geo: str = "province_1401100000", q: Annotated[int, Query(ge=1, le=4)] = 1
):
    with connect() as db:
        if not db.execute("SELECT 1 FROM crops WHERE id=?", (crop_id,)).fetchone():
            raise HTTPException(404, "Unknown crop")
        return history(db, geo, crop_id, q)
