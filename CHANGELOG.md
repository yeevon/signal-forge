# Changelog

Who did what on signal-forge. **Jose** = done by Jose. **Claude** = done by the Claude assistant. Explanations and reviews from Claude are listed as guidance; the code and setup that followed were written by Jose.

## 2026-12-28

### Jose

- Built the search endpoint, which returns stored runs and filters them by any run detail except notes.
- Built the download endpoint, which returns the original file under its original name.
- Added the search form and results table to the page.
- Added the download form, which saves the file under the name the API sends.

### Claude

- Guidance: safe SQL parameters, sending search filters in the URL, showing results in React, and how a file download works from JavaScript.
- Restyled the page in `App.css`: a card for each section, a shared form grid and table styles. Added the headings and labels that go with it.
- Wrote the Story 5 file from Jose's planned steps, and the partial search backlog story.
- Wrote the API and unit tests for search and download, and one integration test per endpoint against the real database.
- Updated the Playwright tests to cover upload, search and download together, plus the download error messages.
- Wrote the portfolio suggestions in the backlog.
- Wrote `scripts/project-setup.sh`, and fixed `scripts/init_db.sh` to use the names in `.env`.
- Added the missing `psycopg` pool package to `pyproject.toml`.
- Wrote the README.

## 2026-12-27

### Jose

- Added the 415 (not a CSV) and 413 (over 10 MB) checks to the upload endpoint.
- Upload page: success and error alerts, showing the reason the API sends, and a refresh to clear the input.
- Replaced the old form unit test with one that checks the file is sent to the API.
- Wrote Story 4 (run details).
- Added the `run_data` table migration, linked to the uploaded file.
- Updated the upload endpoint to accept and save the run details.
- Added the run detail fields to the upload form, sent them to the endpoint, and adjusted the layout to fit.
- Fixed the date label not being connected to its field, and empty component and notes fields being saved as the text "null".

### Claude

- Guidance: status codes, showing API errors on the page, and the example the new unit test is based on. Fixed a URL typo in that test.
- Wrote the API tests: 6 pytest tests in `src/backend/tests/` that use a fake database.
- Wrote 3 Playwright tests: successful upload, wrong file type, and no file selected.
- Added the API tests to `scripts/run-tests.sh`.
- Guidance for Story 4: the JSX error in the date field, matching `htmlFor` to `id`, and why `FormData` turns null into text.
- Updated the unit, API and Playwright tests for the run details, and added new ones for missing required fields, empty optional fields, and a database error while saving run details.

## 2026-12-26

### Jose

- Wrote Story 3 (save uploaded file).
- Added the `raw_csv_file` table migration.
- Split the back end into `config.py`, `routes.py` and `main.py`.
- Built the upload endpoint, which saves the file, its size and its SHA-256 hash to Postgres.
- Connected the upload form to the endpoint.

### Claude

- Guidance: `BYTEA` vs `TEXT`, how dbmate tracks migrations, what goes in config, routes, schemas and services, safe SQL parameters, and the causes of the migration and 422 errors.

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
