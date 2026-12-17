#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
for python in python3 python3.12 python3.11 python3.13 python3.14; do
  if "$python" -c 'import sys; sys.exit(sys.version_info < (3,11))' 2>/dev/null; then
    exec "$python" scripts/launch.py
  fi
done
echo "Install Python 3.11+ with venv support." >&2
exit 1
