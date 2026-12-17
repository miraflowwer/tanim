import os
import shutil
import signal
import subprocess
import sys
from pathlib import Path
from queue import Queue
from threading import Thread

windows = os.name == "nt"
python = Path(".venv/Scripts/python.exe" if windows else ".venv/bin/python")
pnpm = shutil.which("pnpm")
if not pnpm or not shutil.which("node"):
    sys.exit("Install Node 20+ and pnpm 9+ (try corepack enable).")
for program, minimum in (("node", 20), (pnpm, 9)):
    version = subprocess.check_output([program, "--version"], text=True)
    if int(version.lstrip("v").split(".")[0]) < minimum:
        sys.exit("Upgrade to Node 20+ and pnpm 9+.")
if not python.exists():
    subprocess.run([sys.executable, "-m", "venv", ".venv"], check=True)
if subprocess.run(
    [python, "-c", "import fastapi,uvicorn,pydantic"], stderr=subprocess.DEVNULL
).returncode:
    subprocess.run([python, "-m", "pip", "install", "-q", "-e", "."], check=True)
vite = Path("frontend/node_modules/vite/bin/vite.js")
if not vite.exists():
    subprocess.run([pnpm, "--dir", "frontend", "install", "--frozen-lockfile"], check=True)

children = []
done = Queue()


def watch(child):
    done.put(child.wait())


def stop(*_):
    raise KeyboardInterrupt


signal.signal(signal.SIGTERM, stop)
try:
    for command, cwd in [
        (
            [
                str(python),
                "-m",
                "uvicorn",
                "backend.main:app",
                "--host",
                "127.0.0.1",
                "--port",
                "8000",
                "--no-access-log",
                "--reload",
                "--reload-dir",
                "backend",
                "--reload-dir",
                "data/snapshots",
                "--reload-include",
                "manifest.json",
            ],
            ".",
        ),
        (["node", str(vite.resolve())], "frontend"),
    ]:
        child = subprocess.Popen(
            command,
            cwd=cwd,
            start_new_session=not windows,
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if windows else 0,
        )
        children.append(child)
        Thread(target=watch, args=(child,), daemon=True).start()
    raise SystemExit(done.get())
except KeyboardInterrupt:
    pass
finally:
    for child in children:
        if child.poll() is None:
            if windows:
                child.send_signal(signal.CTRL_BREAK_EVENT)
            else:
                child.terminate()
    for child in children:
        try:
            child.wait(timeout=4)
        except subprocess.TimeoutExpired:
            child.kill()
            child.wait()
