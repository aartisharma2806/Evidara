-- Evidara Optional Docker PostgreSQL Initialization Script
-- Mounted to /docker-entrypoint-initdb.d/01-init.sql when using Docker Compose.
-- Note: Local PostgreSQL 19 on Windows runs Flyway migrations directly via Spring Boot.

-- Vector search (pgvector) is planned for Phase 2+ semantic passage retrieval.
-- When using a pgvector-enabled PostgreSQL image in future phases, enable with:
-- CREATE EXTENSION IF NOT EXISTS vector;

SELECT 'Evidara database container initialized for Phase 1' AS status;
