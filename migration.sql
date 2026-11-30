CREATE TABLE
    students (
        id SERIAL PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL
    );

INSERT INTO
    students (first_name, last_name)
VALUES
    ('Jane', 'Maina'),
    ('Brian', 'Too');