# Test data platform: high-level spec

## Purpose

An internal web app where engineers store test data files, find them again, and analyze them. It replaces test files scattered across shared drives, laptops and email. It ships in two features: Feature 1 is a complete app by itself, and Feature 2 adds analysis on top of it.

## Stack

| Layer | Technology |
| --- | --- |
| Front end | React |
| Back end | Python (FastAPI) |
| Database | PostgreSQL |

## Decisions

- No users or authentication.
- Uploaded files are stored in PostgreSQL.
- Only CSV files are accepted.
- Maximum file size: 10 MB. Typical files are 2–5 MB. Larger files are rejected.
- Run details are free text, with no fixed lists of values.
- Required details: test date, test stand, test type, operator.
- Optional details: part or engine tested, notes.
- Test stand is the physical rig or facility. Test type is the kind of test (for example hot fire or vibration).

## Feature 1: Test data catalog

A user can store a test data file with descriptive details and find it again later.

Expected outcomes:

- A user can upload a CSV test data file.
- At upload, the user records details about the run: test date, test stand, part or engine tested, test type, operator and notes.
- A user can see every stored run in one list.
- A user can download the original file, unchanged.

Strech:

- A user can filter the list by any recorded detail and search the notes.
- A user can open a run to view its details.

## Feature 2: Data analysis

A user can see and compare the data inside stored runs, not just the files. This feature builds on Feature 1.

Expected outcomes:

- A user viewing a run sees its data charted over time.
- A user can choose which data channels the chart shows.
- A user can pick two runs and see the same channel from both on one chart.
- Files uploaded before this feature was added can be charted and compared too.
