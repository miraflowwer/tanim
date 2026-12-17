"""Serve production assets and an isolated API for the browser suite."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory

import uvicorn
from fastapi.staticfiles import StaticFiles

from backend.main import app

if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        os.environ["TANIM_DB_PATH"] = str(Path(folder) / "browser.db")
        app.mount("/", StaticFiles(directory="frontend/dist", html=True))
        uvicorn.run(app, host="127.0.0.1", port=17923, log_level="warning")
