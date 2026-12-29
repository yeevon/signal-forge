#!/bin/bash
# First-time setup: checks the required tools, then installs everything the app needs.
# Safe to run again; it skips what is already done.
cd "$(dirname "$0")/.." || exit 1

fail() {
    echo
    echo "Setup stopped: $1"
    exit 1
}

# --- 1. Required tools. Check them all first, so the user sees everything missing at once. ---
echo "--- Checking required tools ---"
missing=0

check_tool() {
    local command=$1 name=$2 how_to_install=$3
    if command -v "$command" > /dev/null; then
        echo "  OK       $name"
    else
        echo "  MISSING  $name -> $how_to_install"
        missing=1
    fi
}

check_tool node "Node.js" "https://nodejs.org/en/download (version 22.13 or newer)"
check_tool npm "npm" "comes with Node.js"
check_tool uv "uv (Python)" "https://docs.astral.sh/uv/getting-started/installation"
check_tool psql "PostgreSQL" "sudo apt install postgresql"
check_tool dbmate "dbmate" "https://github.com/amacneil/dbmate#installation"

# The front-end tools only support these Node.js versions.
if command -v node > /dev/null && ! node -e '
    const [major, minor] = process.versions.node.split(".").map(Number)
    const ok = (major === 20 && minor >= 19) || (major === 22 && minor >= 13) || major >= 24
    process.exit(ok ? 0 : 1)'; then
    echo "  TOO OLD  Node.js $(node --version) -> use 20.19+, 22.13+ or 24+"
    missing=1
fi

[ "$missing" -eq 0 ] || fail "install the tools listed above, then run this script again."

pg_isready -q || fail "PostgreSQL is installed but not running. Start it with: sudo systemctl start postgresql"

# --- 2. Settings file ---
echo "--- Checking .env ---"
if [ -f .env ]; then
    for name in UN PW DATABASE_NAME DATABASE_URL DBMATE_MIGRATIONS_DIR DBMATE_SCHEMA_FILE; do
        grep -q "^$name=." .env || fail "$name is missing from .env"
    done
    echo "  Using the existing .env"
else
    password=$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')
    # umask keeps the file readable only by you, since it holds a password.
    (umask 077 && cat > .env) << EOF
UN=signal_forge
PW=$password
DATABASE_NAME=test_data
DATABASE_URL=postgres://signal_forge:$password@127.0.0.1:5432/test_data?sslmode=disable
DBMATE_MIGRATIONS_DIR=src/backend/src/backend/database/migrations
DBMATE_SCHEMA_FILE=src/backend/src/backend/database/schema.sql
EOF
    echo "  Created .env with a random database password"
fi

# --- 3. Packages ---
echo "--- Installing back-end packages ---"
uv sync --directory src/backend || fail "could not install the back-end packages."

echo "--- Installing front-end packages (React, Vite, Jest, Playwright) ---"
npm --prefix src/front-end install || fail "could not install the front-end packages."

echo "--- Installing the Playwright test browser ---"
(cd src/front-end && npx playwright install chromium) || fail "could not install the Playwright browser."

# --- 4. Database ---
echo "--- Setting up the database ---"
# "dbmate status" only works if the database exists and the login in .env is right.
if dbmate status > /dev/null 2>&1; then
    echo "  Database already exists"
else
    echo "  Creating the database (sudo may ask for your password)"
    ./scripts/init_db.sh || fail "could not create the database. If the user or database already exists, check that UN, PW, DATABASE_NAME and DATABASE_URL in .env match it."
fi

# Setup only applies migrations, so leave the tracked schema.sql alone.
dbmate --no-dump-schema migrate || fail "could not apply the database migrations."

echo
echo "Setup complete. Start the app with: ./scripts/dev-start-up.sh"
