from decimal import Decimal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .data import quarters


class Plan(BaseModel):
    model_config = ConfigDict(extra="forbid")
    place: str = Field(max_length=64)
    quarter: str = Field(max_length=10)
    crop: str = Field(max_length=64)
    area: Decimal = Field(ge=Decimal("0.1"), le=50, decimal_places=1)


def local_result(**values):
    return {"data_kind": "local", **values}


def validate_plan(db, plan: Plan):
    crop = db.execute("SELECT * FROM crops WHERE id=?", (plan.crop,)).fetchone()
    place = db.execute(
        "SELECT 1 FROM places WHERE id=? AND level='municipality_city'", (plan.place,)
    ).fetchone()
    if not crop or not place or plan.quarter not in quarters():
        raise HTTPException(422, "Unknown crop, municipality or quarter")
    return crop
