-- Separate database for integration tests, so tests can wipe and
-- migrate it freely without touching development data.
CREATE DATABASE daybook_test OWNER daybook;
