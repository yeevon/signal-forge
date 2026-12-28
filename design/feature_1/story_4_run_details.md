# Story 4: Run details

As the developer, I want the user to enter run details with the test file so each run is saved with the information needed to find it later.

## Tasks

- [X] Add columns to the database table for the run details
- [X] Update upload endpoint to accept and save the run details
- [X] Add run detail fields to the upload form
- [ ] Update unit, API and Playwright tests

## Run details

- Required: test date, test stand, test type, operator
- Optional: part or engine tested, notes

## Done when

- Run details are saved in DB with the test file
- Upload is rejected if a required field is missing, and user sees why
- Upload works when optional fields are left empty
- Unit, API and Playwright test have been updated

## Not in this story

- List of stored runs
- Download test file
- Filter and search
