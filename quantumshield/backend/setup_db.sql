-- Run as the postgres superuser, e.g.:
--   sudo -u postgres psql -f setup_db.sql

CREATE USER quantumshield WITH PASSWORD 'quantumshield';
CREATE DATABASE quantumshield OWNER quantumshield;
GRANT ALL PRIVILEGES ON DATABASE quantumshield TO quantumshield;
