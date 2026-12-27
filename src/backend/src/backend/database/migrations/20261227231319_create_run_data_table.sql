-- migrate:up
CREATE TABLE run_data (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    csv_file_id BIGINT NOT NULL,
    run_date TIMESTAMPTZ NOT NULL,
    test_stand TEXT NOT NULL,
    test_type TEXT NOT NULL,
    tester TEXT NOT NULL,
    component_tested TEXT,
    notes TEXT,

    CONSTRAINT fk_raw_csv_file
        FOREIGN KEY (csv_file_id)
        REFERENCES raw_csv_file (id)
        ON DELETE CASCADE
);

-- migrate:down
DROP TABLE run_data;