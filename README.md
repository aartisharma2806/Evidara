# Evidara

**Scientific Evidence & Contradiction Intelligence Platform — Phase 1: Foundation**

Evidara is built to help researchers manage peer-reviewed papers, extract structured experimental claims, compare methodologies and datasets across studies, identify potentially conflicting scientific findings, and trace every conclusion directly back to original source passages.

> **Phase 1 Scope Notice:** This release implements the production-minded application foundation across the React frontend, Spring Boot backend, Python FastAPI NLP service, PostgreSQL configuration, and optional Docker Compose setup. Document ingestion, embeddings, RAG, authentication, and AI extraction/contradiction workflows are intentionally deferred to subsequent phases.

---

## Architecture Overview

| Component | Technology | Responsibility | Default Port |
| --- | --- | --- | --- |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, Axios | Scientific SaaS UI shell, navigation, service health telemetry, and Phase 1 placeholder workspace pages | `5173` |
| **Primary Backend** | Java 25, Spring Boot 4.2.0, Maven, Spring Data JPA, Flyway, Spring Security (foundation), Actuator, SpringDoc OpenAPI | Primary business API, environment configuration, PostgreSQL connectivity & migrations, global exception handling | `8080` |
| **NLP Service** | Python 3.12, FastAPI, Uvicorn, Pydantic, PyMuPDF (prepared) | Specialized document processing & scientific NLP runtime foundation | `8001` |
| **Database** | PostgreSQL 19 (`evidara_db`) | Relational persistence (`system_metadata` via Flyway V1); `pgvector` readiness documented for later phases | `5432` (local) / `5433` (optional Docker) |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for service boundaries, data flow, and pgvector planning.

---

## Project Structure

```text
Evidara/
├── frontend/                  # React + TypeScript + Vite SaaS application
├── backend/                   # Java 25 + Spring Boot 4.2.0 primary backend
├── nlp-service/               # Python 3.12 + FastAPI NLP foundation
├── infrastructure/            # Optional Docker Compose & PostgreSQL init config
├── docs/                      # Architecture, setup guides, and Phase 1 report
├── .env.example               # Environment variable placeholders (no secrets)
├── .gitignore
└── README.md
```

---

## Prerequisites (Windows)

- **Java:** JDK 25 (`JAVA_HOME` pointing to JDK 25)
- **Node.js & npm:** Node.js 26 + npm 11
- **Python:** Python 3.12
- **Database:** Local PostgreSQL 19 (or Docker Desktop for optional containerized database)
- **Git**

---

## Quick Start (Windows PowerShell)

### 1. Configure Environment Variables

Create a root `.env` file from `.env.example` and supply your local PostgreSQL password:

```powershell
Copy-Item .env.example .env
```

Never commit `.env` to Git.

### 2. Configure PostgreSQL (`evidara_db`)

Ensure local PostgreSQL 19 is running on port `5432` and create `evidara_db`:

```powershell
& "C:\Program Files\PostgreSQL\19\bin\psql.exe" -U postgres -h localhost -p 5432 -c "CREATE DATABASE evidara_db;"
```

See [docs/DEVELOPMENT_SETUP.md](docs/DEVELOPMENT_SETUP.md) for authentication details and Mode B (optional Docker Compose on port `5433`).

### 3. Run All Three Services

**Terminal 1 — Java Backend (`http://localhost:8080`):**

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**Terminal 2 — Python NLP Service (`http://localhost:8001`):**

```powershell
cd nlp-service
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

**Terminal 3 — React Frontend (`http://localhost:5173`):**

```powershell
cd frontend
npm install
npm run dev
```

---

## Key Phase 1 Endpoints

### Java Backend (`http://localhost:8080`)
- `GET /api/v1/health` (also aliased at `GET /api/health`)
- `GET /api/v1/info` (also aliased at `GET /api/info`)
- `GET /actuator/health`
- `GET /swagger-ui.html` and `GET /v3/api-docs`

### Python NLP Service (`http://localhost:8001`)
- `GET /health`
- `GET /info` (also aliased at `GET /api/v1/info`)
- `GET /docs` (FastAPI Swagger UI)

---

## Running Tests

```powershell
# Frontend typecheck, production build, and Vitest smoke tests
cd frontend
npm run build
npm test

# Java backend unit and integration tests
cd ..\backend
.\mvnw.cmd test

# Python NLP service tests
cd ..\nlp-service
.\.venv\Scripts\python.exe -m pytest
```

---

## Documentation Index

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System architecture, service boundaries, and database/pgvector strategy
- [docs/AUTHENTICATION.md](docs/AUTHENTICATION.md) — Phase 2 JWT, refresh cookie rotation, email abstraction, and auth endpoints
- [docs/WORKSPACE_ACCESS_CONTROL.md](docs/WORKSPACE_ACCESS_CONTROL.md) — Multi-tenant workspace isolation, RBAC matrix, and invitation workflows
- [docs/DEVELOPMENT_SETUP.md](docs/DEVELOPMENT_SETUP.md) — Complete Windows setup, PostgreSQL, and Docker Compose operating modes
- [docs/PHASE_1_SETUP.md](docs/PHASE_1_SETUP.md) — Phase 1 operational checklist and environment verification steps
- [docs/PHASE_1_IMPLEMENTATION_REPORT.md](docs/PHASE_1_IMPLEMENTATION_REPORT.md) — Observed Phase 1 build, test, and verification results
- [docs/PHASE_2_IMPLEMENTATION_PLAN.md](docs/PHASE_2_IMPLEMENTATION_PLAN.md) — Phase 2 inspection findings and execution plan
- [docs/PHASE_2_IMPLEMENTATION_REPORT.md](docs/PHASE_2_IMPLEMENTATION_REPORT.md) — Observed Phase 2 auth, workspace, and UI redesign verification results
- [infrastructure/README.md](infrastructure/README.md) — Optional Docker Compose usage and port-conflict avoidance
