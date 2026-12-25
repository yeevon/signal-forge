# Changelog

Who did what on signal-forge. **Jose** = done by Jose. **Claude** = done by the Claude assistant. Explanations and reviews from Claude are listed as guidance; the code and setup that followed were written by Jose.

## 2026-12-24

### Jose

- Removed the default Vite/React code, styles and icons.
- Built the landing page: `Header` and `FileUpload` components, shown in `App.jsx`, with minimal styles in `App.css`.
- Added browsing for and selecting a file to upload (the upload API comes in a later story).
- Fixed the `Header` import/export mismatch, the header `flex` typo, and the form's `multipart/form-data` typo.
- Story 2 (simple UI) complete.

### Claude

- Guidance: default vs named exports, header sizing, placing the button under the file input with flexbox, and the causes of the bugs above.
- Set up Jest (with React Testing Library) and Playwright: config files, npm scripts, ESLint test globals and `.gitignore` entries.
- Wrote the baseline tests: 9 unit tests (`Header`, `FileUpload`, `App`) and 2 Playwright tests (page loads, file selection). The form test caught the `multipart/form-data` typo.
- Added `scripts/run-tests.sh` to run the unit and e2e tests from the repo root.

## 2026-12-23

### Jose

- Installed dbmate and configured it in `.env` (`DATABASE_URL`, migrations dir and schema file under `src/backend/src/backend/database/`).
- Wrote the first migration: `test` table (`id`, `message`); inserted a test row by hand in psql.
- Added a psycopg connection pool to `main.py` with a `get_db` dependency; `/` queries the `test` table.
- Fixed the DB login failing because of the `USERNAME` env var clash, and the duplicate `FastAPI()` app.
- Confirmed FastAPI returns data from Postgres. Story 1 (project setup) complete.

### Claude

- Guidance: how FastAPI reaches Postgres (routes, session/connection, `Depends`), what models vs schemas are, how dbmate migrations work, and the causes of the login and duplicate-app bugs.
- Generated the 10 simulated HIL / sensor CSV files in `sample_data/` (Feature 1, step 3), from 50 KB to 9.1 MB, plus one 13 MB file to test rejection over the 10 MB limit. Generator script was kept out of the repo.

## 2026-12-17

### Jose

- Wrote Story 1 (project setup).
- Set up the React front end and its `.gitignore`.
- Set up the FastAPI back end.
- Set up local PostgreSQL with `scripts/init_db.sh` / `init_db.sql`; added setup and start-up scripts; reorganized folders.

## 2026-12-14

### Jose

- Created the repo and added the high-level spec (`design/spec.md`).
- Set up the Claude assistant (`CLAUDE.md`, skills) and started Feature 1 planning.
