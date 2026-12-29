#!/bin/bash
set -e
cd "$(dirname "$0")/.."

# Load .env variables into the shell
export $(grep -v '^#' .env | xargs)

# Pass them into sql. "<" is used because the postgres user can't read files in your home folder.
sudo -u postgres psql \
    -v ON_ERROR_STOP=1 \
    -v db_user="$UN" \
    -v db_password="$PW" \
    -v db_name="$DATABASE_NAME" \
    < scripts/init_db.sql
