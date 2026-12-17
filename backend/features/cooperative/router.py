from fastapi import APIRouter

from backend.shared.db import connect, rows
from backend.shared.validation import local_result

router = APIRouter(prefix="/api", tags=["cooperative"])


@router.get("/cooperative/summary")
def cooperative_summary():
    with connect() as db:
        groups = rows(
            db,
            """SELECT place,quarter,crop,sum(units)/10.0 area,count(*) n FROM plans GROUP BY
                place,quarter,crop""",
        )
        return local_result(
            groups=groups,
            plans=sum(g["n"] for g in groups),
            area=round(sum(g["area"] for g in groups), 1),
        )
