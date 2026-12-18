# Story: Dev scripts

As a developer, I can set up and update the project from a fresh clone with scripts.

## project-setup.sh

- Install backend dependencies (`uv sync`)
- Install front-end dependencies (`npm install`)
- Check whether Postgres is installed; install it if not
- Create the database (run `init_db.sh`)
- Run migrations

## Migration script

- Apply hand-written SQL files in order to create and change tables

## Done when

- A fresh clone plus `./scripts/project-setup.sh` gives a working app via `./scripts/dev-start-up.sh`
- Running the migration script applies any new table changes
