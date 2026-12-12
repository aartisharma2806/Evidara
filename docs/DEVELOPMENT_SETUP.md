# Evidara — Development Setup Guide (Windows)

This guide covers environment configuration, database setup, running all three services locally on Windows PowerShell, and using the optional Docker Compose stack.

---

## 1. Environment Variables

All services read configuration from environment variables or a local `.env` file (ignored by Git).

1. From the repository root (`Evidara/`), copy `.env.example` to `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Edit `.env` and set `DB_PASSWORD` to your local PostgreSQL password (or a password of your choice if using Docker PostgreSQL). Leave values unquoted so both Spring Boot property import and Python `pydantic-settings` parse them identically.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_HOST` | `localhost` | PostgreSQL hostname |
| `DB_PORT` | `5432` | PostgreSQL port (`5432` local, `5433` optional Docker) |
| `DB_NAME` | `evidara_db` | Target database name |
| `DB_USERNAME` | `postgres` | Database username |
| `DB_PASSWORD` | *(placeholder)* | Database password (required; never commit) |
| `DOCKER_POSTGRES_PORT` | `5433` | Host port mapped by Docker Compose PostgreSQL |
| `BACKEND_PORT` | `8080` | Spring Boot HTTP port |
| `SPRING_PROFILES_ACTIVE` | `local` | Active Spring profile (`local` enables detailed health output) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Allowed frontend origin for Java backend |
| `NLP_SERVICE_URL` | `http://localhost:8001` | Base URL for Python NLP service |
| `NLP_PORT` | `8001` | FastAPI Uvicorn port |
| `NLP_ENVIRONMENT` | `development` | Active Python service environment label |
| `NLP_LOG_LEVEL` | `INFO` | Python logging level |
| `NLP_CORS_ORIGINS` | `http://localhost:5173` | Allowed frontend origin for FastAPI |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Java backend URL used by frontend Axios client |
| `VITE_NLP_BASE_URL` | `http://localhost:8001` | Python NLP URL used by frontend Axios client |

---

## 2. Database Operating Modes

Evidara supports two modes to prevent running duplicate PostgreSQL instances on port `5432`.

### Mode A: Local PostgreSQL 19 (Recommended on Windows)

Use the already-installed local **PostgreSQL 19** Windows service (`postgresql-x64-19`) on port `5432`:

1. Verify the service is running:

   ```powershell
   Get-Service *postgre*
   & "C:\Program Files\PostgreSQL\19\bin\pg_isready.exe" -h localhost -p 5432
   ```

2. Create the `evidara_db` database if it does not already exist:

   ```powershell
   & "C:\Program Files\PostgreSQL\19\bin\psql.exe" -U postgres -h localhost -p 5432 -c "CREATE DATABASE evidara_db;"
   ```

3. Keep `DB_HOST=localhost` and `DB_PORT=5432` in `.env`.

### Mode B: Optional Docker Compose PostgreSQL

If you prefer an isolated PostgreSQL container (including pre-packaged `pgvector` support):

1. Keep local PostgreSQL 19 untouched on `5432`. Docker Compose maps the container to **`5433`** by default via `DOCKER_POSTGRES_PORT=5433`.
2. Start the optional database container from `infrastructure/`:

   ```powershell
   cd infrastructure
   docker compose --env-file ..\.env up -d
   ```

3. Update `DB_PORT=5433` in `.env` when running local services against the Docker database.
4. Or run the entire stack inside containers:

   ```powershell
   cd infrastructure
   docker compose --env-file ..\.env --profile full-stack up -d --build
   ```

---

## 3. Running Each Service Independently

### 3.1 Java Spring Boot Backend

Spring Boot automatically imports `../.env` when launched from `backend/`.

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Verify endpoints:
- `http://localhost:8080/api/v1/health` (and `/api/health`)
- `http://localhost:8080/api/v1/info` (and `/api/info`)
- `http://localhost:8080/actuator/health`
- `http://localhost:8080/swagger-ui.html`

### 3.2 Python FastAPI NLP Service

```powershell
cd nlp-service
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

Verify endpoints:
- `http://localhost:8001/health`
- `http://localhost:8001/info` (and `/api/v1/info`)
- `http://localhost:8001/docs`

### 3.3 React + Vite Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## 4. Verification & Test Commands

### Frontend
```powershell
cd frontend
npm run build
npm test
```

### Java Backend
```powershell
cd backend
.\mvnw.cmd test
```

### Python NLP Service
```powershell
cd nlp-service
.\.venv\Scripts\python.exe -m pytest
```
