#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo ""
echo "  ============================================="
echo "    DubPulse Studio — Local Dubbing Workspace"
echo "  ============================================="
echo ""

PYTHON_BIN="${PYTHON_BIN:-python3}"
if ! command -v "$PYTHON_BIN" >/dev/null 2>&1; then
  echo "[ERROR] python3 not found. Please install Python 3.10+."
  exit 1
fi

if [ ! -x ".venv/bin/python" ]; then
  echo "[1/3] Creating virtual environment (.venv)..."
  "$PYTHON_BIN" -m venv .venv
fi

echo "[2/3] Checking Python dependencies..."
.venv/bin/python -m pip install -q --upgrade pip
.venv/bin/python -m pip install -q -r requirements.txt

echo "[3/3] Starting DubPulse Studio (first launch downloads ~380MB ONNX weights once)..."
exec .venv/bin/python server.py --open "$@"
