-- migrate:up
CREATE TABLE test (
    id SERIAL PRIMARY KEY,
    message VARCHAR(50)
);

-- migrate:down

