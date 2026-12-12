-- Evidara Phase 1: Minimal System Metadata Table
-- Domain research tables (papers, claims, passages, comparisons) and pgvector
-- embeddings will be introduced in subsequent phases.

CREATE TABLE IF NOT EXISTS system_metadata (
    id          BIGSERIAL PRIMARY KEY,
    meta_key    VARCHAR(100) NOT NULL UNIQUE,
    meta_value  VARCHAR(255) NOT NULL,
    description VARCHAR(500),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO system_metadata (meta_key, meta_value, description)
VALUES
    ('schema_phase', '1', 'Current Evidara database schema phase'),
    ('pgvector_readiness', 'documented_deferred', 'pgvector extension planned for Phase 2+ semantic retrieval')
ON CONFLICT (meta_key) DO NOTHING;
