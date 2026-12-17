import logging
import sqlite3
from contextlib import asynccontextmanager
from hashlib import sha256

from fastapi import FastAPI
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from starlette.responses import Response

from backend.features.cooperative import router as cooperative_router
from backend.features.crops import router as crops_router
from backend.features.planting import router as planting_router
from backend.features.supply import router as supply_router
from backend.shared.data import META, quarters
from backend.shared.db import initialize


@asynccontextmanager
async def lifespan(app):
    initialize()
    yield


app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None)
CATALOG = {"/api/crops", "/api/geographies", "/api/map-geometry"}


@app.middleware("http")
async def cache_policy(request, call_next):
    response = await call_next(request)
    if request.url.path not in CATALOG or response.status_code != 200:
        response.headers["Cache-Control"] = "no-store"
        return response
    if "etag" not in response.headers:
        body = b"".join([chunk async for chunk in response.body_iterator])
        response = Response(body, headers=dict(response.headers))
        response.headers["ETag"] = f'W/"{sha256(body).hexdigest()}"'
    response.headers["Cache-Control"] = "public, max-age=3600"
    if request.headers.get("if-none-match") == response.headers["etag"]:
        return Response(
            status_code=304,
            headers={
                "ETag": response.headers["etag"],
                "Cache-Control": response.headers["cache-control"],
            },
        )
    return response


app.add_middleware(GZipMiddleware, minimum_size=512)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost", "testserver"])


@app.exception_handler(sqlite3.Error)
@app.exception_handler(OSError)
async def resource_failure(request, exc):
    logging.getLogger("uvicorn.error").exception(
        "Resource failure on %s %s", request.method, request.url.path, exc_info=exc
    )
    return JSONResponse({"detail": "Resource unavailable"}, status_code=503)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/datasets")
def datasets():
    return META


@app.get("/api/planning-options")
def planning_options():
    return dict(quarters=quarters(), version=META["version"], retrieved=META["retrieved"])


app.include_router(planting_router)
app.include_router(supply_router)
app.include_router(crops_router)
app.include_router(cooperative_router)
