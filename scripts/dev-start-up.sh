#!/bin/bash
cd "$(dirname "$0")/.." || exit 1

if ! pg_isready -q; then
    echo "Postgres is not running. Start it with: sudo systemctl start postgresql"
    exit 1
fi

trap 'kill 0' EXIT

npm --prefix ./src/front-end/ run dev &
uv run --directory ./src/backend fastapi dev src/backend/main.py
