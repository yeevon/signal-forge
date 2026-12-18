#!/bin/bash
set -e

# Load .env variables into the shell
export $(grep -v '^#' .env | xargs)

# Pass them into sql
sudo -u postgres psql \
    -v db_user="$USERNAME" \
    -v db_password="$PASSWORD" \
    -v db_name="$DATABASE_NAME" \
    -f scripts/init_db.sql