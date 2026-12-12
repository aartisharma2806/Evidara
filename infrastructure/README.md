# Evidara Infrastructure (Optional Docker Compose)

Evidara supports two PostgreSQL operating modes so you do **not** run duplicate database servers on port `5432`:

## Mode A: Local Development (Default on Windows)

Use your installed **PostgreSQL 19** server on `localhost:5432` and run the frontend, Java backend, and Python NLP service directly on Windows. Do **not** start the Docker PostgreSQL container on port `5432` while local PostgreSQL 19 is active.

## Mode B: Containerized Development (Optional)

By default, `docker-compose.yml` maps the PostgreSQL container (`evidara-postgres`) to host port **`5433`** (`${DOCKER_POSTGRES_PORT:-5433}:5432`) so it will not collide with a local PostgreSQL service on `5432`.

### Start Only Optional Docker PostgreSQL

From `infrastructure/` (after creating a root `.env` from `.env.example`):

```powershell
docker compose --env-file ..\.env up -d
```

To connect the local Java backend to the Docker database instead of local PostgreSQL 19, set `DB_PORT=5433` in `.env`.

### Start Full Containerized Stack

```powershell
docker compose --env-file ..\.env --profile full-stack up -d --build
```

### Stop Containers

```powershell
docker compose --env-file ..\.env --profile full-stack down
```

Named volume `evidara_pg_data` persists database state across container restarts. Remove it only if you intentionally want a clean database (`docker compose --env-file ..\.env down -v`).
