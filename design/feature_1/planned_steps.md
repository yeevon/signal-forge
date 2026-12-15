# Planned steps

1. Initial project setup to run local
2. Postgres local db setup needed
3. 10 csv sim data files with varying file sizes needed (create with ai assistance)
4. Create simple ui front end can upload a file
    - react unit test and simple playwright test
5. Once file is uploaded should trigger api to save file to postgres
    - playwright test and api test
6. update UI to have mandatory fields
    - react unit test and playwright test
7. update api to capture mandatory field information
    - api unit and integration test
8. update postgres db to have columns to save mandatory fields
    - E2E test that fields are populated correctly once uploaded
9. create api that outputs dislplay of stored runs this will be column data saved during ingestion and file name
    - api unit and integration test
10. Display the api output on the UI
    - react unit and playwright test
11. make file name a link that will trigger download allowing user to save local copy of the file
    - E2E tests