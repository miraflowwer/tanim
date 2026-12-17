from datetime import date
from typing import Protocol

from .models import CropRecord, GeographyRecord, PlanRecord, ReferenceRecord


class RepositoryError(RuntimeError):
    """A safe repository failure that must not expose SQL or credentials."""


class DatasetNotReadyError(RepositoryError):
    """The configured dataset is not registered in the repository."""


class RiskDataRepository(Protocol):
    def dataset_is_ready(self, dataset_version: str) -> bool: ...

    def get_crop(self, crop_id: str) -> CropRecord | None: ...

    def get_geography(self, geography_id: str) -> GeographyRecord | None: ...

    def get_plans(
        self,
        crop_id: str,
        geography_id: str,
        geography_database_id: int,
        period_start: date,
        period_end: date,
    ) -> list[PlanRecord]: ...

    def get_reference(
        self,
        crop_id: str,
        geography_database_id: int,
        period_start: date,
        period_end: date,
        dataset_version: str,
    ) -> ReferenceRecord | None: ...
