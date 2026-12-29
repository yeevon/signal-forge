# Portfolio suggestions

Ideas to make the project stronger for someone reviewing it, in suggested order.

## 1. README

The first thing a visitor sees, and today it is one line.

- What the app does and the problem it solves
- Screenshot or short GIF: upload, search, download
- Stack, how to run it, how to run the tests
- Short list of technical decisions and why (for example, files stored in PostgreSQL)

## 2. Tests run on every push (GitHub Actions)

- Run the unit, API, integration and Playwright tests, with a Postgres service for the ones that need it
- Show the pass/fail badge in the README

## 3. One-command setup

- Finish the scripts story (see `scripts.md`), or use Docker Compose to start the database, back end and front end together
- Load a few files from `sample_data/` so the app isn't empty on first run

## 4. Feature 2: charts

Already in the spec, and what turns the app from file storage into an engineering tool.

- Chart a run's data over time
- Choose which channels to show
- Compare one channel from two runs

## 5. Test coverage report

- Measure front-end and back-end coverage
- Gives real numbers for `ai_assisted_engineering.md`

## 6. File check at upload

- Reject a CSV that is empty or has no header row, and tell the user why
- Warn when the same file was already uploaded (the SHA-256 hash is already saved)

## 7. Live demo

- Host a small public version with sample data only
- The app has no login, so uploads need to be turned off or the data reset regularly
