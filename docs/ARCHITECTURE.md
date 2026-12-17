# TANIM Architecture and Data Guide

TANIM pairs a FastAPI backend (`backend/`) with a bilingual React and TypeScript client (`frontend/`). Both sides follow a **vertical slice architecture** organized around four domain features: `planting`, `supply`, `crops`, and `cooperative`. Once installed, the application reads its bundled [PSA OpenSTAT snapshot](../data/snapshots/manifest.json) completely offline and never sends local planting plans to external servers.

## Vertical Slice Layout

```text
backend/
  main.py                  # FastAPI app, middleware, health/dataset routes, router wiring
  shared/                  # SQLite db & migrations, PSA seeding, seasonality stats, validation
  features/
    planting/              # /api/analysis, /api/plans, and decimal-precision risk engine
    supply/                # /api/supply-map, /api/map-geometry, /api/geographies
    crops/                 # /api/crops, /api/crops/{crop_id}
    cooperative/           # /api/cooperative/summary

frontend/src/
  main.tsx                 # App shell, error boundary, locale/service context, lazy routes
  shared/                  # API client, runtime schemas, Chrome nav, History view, base CSS
  features/
    planting/              # Simulator, Welcome, Finder, draft reducer, entry CSS
    supply/                # Luzon Supply map, SupplyFilters picker, supply/picker CSS
    crops/                 # 90-crop Library, CropArt SVG icons, library CSS
    cooperative/           # Cooperative Ledger and ledger CSS
```

Each feature slice owns its routes or views, domain logic, and styles. Shared infrastructure stays small and limited to database access, PSA seasonal math, runtime schema checks, and common shell chrome.

## Data and Analysis

The [commodity mapping](../data/registry/psa_commodity_mapping.csv) connects **11 registry crops** (including `purple_yam`, `Ubi [Greater yam]`) to PSA OpenSTAT quarterly production (metric tons), area planted or harvested (ha), and monthly nominal farmgate prices (₱/kg). Varieties for onion and eggplant remain separate. Source periods begin in 2020 or later based on PSA availability.

Each JSON Lines row in `data/snapshots/observations.jsonl` stores geography ID, crop ID, indicator kind, exact commodity name, year, quarter or month number, numeric value, missing flag, and source table ID. Municipalities inherit PSA history from their parent province. Missing observations stay missing, and local hectare totals reflect only plans registered on the local machine.

[Seasonality](../backend/shared/seasonality.py) compares matching calendar quarters across years:

- Quarterly price means require three positive monthly observations from 2024 onward. Reported zeros are displayed but excluded from averages.
- Year-over-year percentage changes require a positive value in the same period one year earlier.
- Seasonal median, range, and relative interquartile range use up to five recent usable quarters (minimum three).
- Annual production shares require all four quarters and a positive annual total.

## Runtime API

- `GET /api/health`, `GET /api/datasets`, `GET /api/planning-options`: service status, snapshot metadata/checksum, and the current plus seven upcoming harvest quarters.
- `GET /api/crops`, `GET /api/crops/{crop_id}?geo=province_1401100000&q=1`: 90-crop catalog and province/region seasonal history (defaults to Benguet).
- `GET /api/geographies`, `GET /api/map-geometry`, `GET /api/supply-map?crop=purple_yam`: Luzon municipality search, simplified GeoJSON boundaries, and regional comparisons (defaults to purple yam).
- `POST /api/analysis`: compares a proposed planting draft against registered local hectares and PSA history without saving.
- `GET /api/plans`, `POST /api/plans`, `DELETE /api/plans/{plan_id}`, `GET /api/cooperative/summary`: local cooperative ledger operations. Areas are stored as integer tenths of a hectare (`1` to `500`). Keep this unauthenticated app on localhost.
- On v1 database upgrade, `backend/shared/db.py` writes a SQLite backup beside the database before migrating to v2. Changed snapshots replace `observations` transactionally after SHA-256 verification.

## Static GitHub Pages Build

For zero-setup web previews without a running FastAPI server, TANIM supports an optional static build deployed via `.github/workflows/pages.yml`:

1. `scripts/build_pages_data.py` bundles the crop and geography registries, `data/snapshots/manifest.json`, `data/snapshots/observations.jsonl`, and `data/geometry/luzon-regions.display.geojson` into `frontend/public/static-data/`.
2. Building with `VITE_STATIC_MODE=true` configures relative asset paths in `frontend/vite.config.ts` and routes frontend `api()` calls to `frontend/src/shared/staticApi.ts`.
3. `frontend/src/shared/staticApi.ts` evaluates seasonal history, supply comparisons, and risk checks in the browser while persisting local planting plans in `localStorage` (`tanim_local_plans_v1`).

## Review a Refresh

The [monthly workflow](../.github/workflows/refresh-government-data.yml) runs on the fifth of each month or manually on `main` and opens a pull request for human review.

1. Run `python scripts/refresh_data.py` from the repository root with Python 3.11+ and `curl`. The script checks dimensions, duplicate keys, numeric bounds, Luzon geographic coverage, expected series count, and prevents silent loss of existing observations.
2. Inspect `data/snapshots/manifest.json` and changed rows against the linked OpenSTAT tables, including units, preliminary flags, and revisions.
3. Run `pytest -q tests/test_api.py` and `ruff check` before merging. Restart the local app to load the refreshed snapshot.

## Verification

With `.venv` active and production frontend assets built (`pnpm build`):

- Backend: `ruff check` and `pytest -q` verify linting, decimal risk calculations, PSA snapshot integrity, v1-to-v2 SQLite migration, and all API routes.
- Frontend: `pnpm lint:frontend`, `pnpm --dir frontend test`, and `pnpm --dir frontend e2e` verify TypeScript types, draft reducer logic, and responsive WCAG 2.2 AA compliance (axe-core, zero overflow, `44px` touch targets, reduced motion) across nine viewports in English and Tagalog.
- Set `TANIM_SCREENSHOTS=1` when running Playwright to regenerate the documentation screenshots in `docs/assets/`.
