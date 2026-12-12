# Evidara — Phase 1 Implementation Report

**Date:** 2026-12-12  
**Phase:** Phase 1 — Foundation Implementation  
**Status:** Foundation built and automated tests verified; live Java-to-PostgreSQL 19 startup requires local `.env` (`DB_PASSWORD`) and `evidara_db` creation by the developer.

---

## 1. Environment Observed

| Tool | Observed Version / State |
| --- | --- |
| **OS** | Windows (`win32`) |
| **Java** | JDK `25.0.1` (`C:\Program Files\Java\jdk-25`) |
| **Node.js / npm** | Node `v26.10.0`, npm `11.19.1` |
| **Python** | Python `3.12.10` (`py -3.12`) |
| **PostgreSQL** | PostgreSQL `19.0` (`postgresql-x64-19` Windows service `Running`, listening on `127.0.0.1:5432`) |
| **Docker** | Docker `29.8.0` |

---

## 2. Architecture Implemented

- **Frontend (`frontend/`):** React 19 + TypeScript + Vite 6 + Tailwind CSS + shadcn/ui-style reusable components + React Router + Axios + Lucide icons. Implemented `AppShell` responsive layout, `Sidebar`, `TopNav`, `PageHeader`, `MetricCard`, `EmptyState`, `LoadingState`, `ErrorState`, `DemoBanner`, and pages for `Dashboard`, `Research Library`, `Claim Analysis`, `Evidence Explorer`, `Comparisons`, `Research Projects`, `Settings`, and `Landing`. All placeholder datasets are explicitly labeled as `Demo Data` / Phase 1 placeholders.
- **Primary Backend (`backend/`):** Java 25 + Spring Boot `4.2.0` + Maven Wrapper (`3.3.4` / Maven `3.9.9`). Configured `spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`, `spring-boot-starter-flyway` (`flyway-database-postgresql`), `spring-boot-starter-security` (stateless Phase 1 foundation), `spring-boot-starter-validation`, `spring-boot-starter-actuator`, and `springdoc-openapi-starter-webmvc-ui` (`3.2.1`). Implemented `SystemController` (`/api/v1/health`, `/api/health`, `/api/v1/info`, `/api/info`), `DatabaseConnectivityChecker`, `EvidaraHealthIndicator`, `SystemMetadata` JPA entity + Flyway `V1__create_system_metadata.sql`, and `GlobalExceptionHandler` with consistent `ApiResponse<T>` / `ApiError` DTOs.
- **NLP Service (`nlp-service/`):** Python `3.12.10` virtual environment (`.venv`) + FastAPI `0.168.0` + Uvicorn `0.56.0` + Pydantic `2.14.4` + `pydantic-settings` + `PyMuPDF 1.26.7` (dependency prepared without PDF parsing or ML logic) + Pytest `8.4.2`. Implemented `create_app()`, environment-based `Settings`, CORS for `http://localhost:5173`, structured logging, custom exception handlers, and `/health`, `/info`, and `/api/v1/info` routes.
- **Database & Optional Docker (`infrastructure/`):** Configured local PostgreSQL 19 environment-variable mapping (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`) without hardcoding credentials. Added `infrastructure/docker-compose.yml` (`pgvector/pgvector:pg19`) mapped to host port `5433` by default (`DOCKER_POSTGRES_PORT=5433`) to prevent port collisions with local PostgreSQL 19 on `5432`, along with persistent volume `evidara_pg_data`, healthcheck, and `full-stack` profile definitions.

---

## 3. Verification Results (Actual Executed Checks)

### 3.1 Frontend (`frontend/`)
- `npm run build` (`tsc -b && vite build`): **PASSED** (1686 modules transformed, built in `4.20s`; `dist/` artifacts generated cleanly with zero TypeScript errors).
- `npm test` (`vitest run`): **PASSED** (`1` test file, `3` tests passed in `3.72s` — verified Dashboard demo markers, non-floating `<header>` layout without `sticky`/`fixed` classes, mocked service status rendering, all 7 additional routes rendering cleanly, and reusable `MetricCard` / `LoadingState` / `ErrorState` / `EmptyState` components).
- Live dev server check (`npm run dev -- --host 127.0.0.1 --port 5173`): **PASSED** (`HTTP 200`, title match `True`).

### 3.2 Java Backend (`backend/`)
- `.\mvnw.cmd test` (`test` profile with H2 in `PostgreSQL` mode, Flyway disabled for isolated unit/integration tests): **PASSED** (`Tests run: 9, Failures: 0, Errors: 0, Skipped: 0`). Covered:
  - `EvidaraApplicationTests` (Spring Boot 4.2.0 application context startup & repository bean wiring)
  - `SystemControllerTest` (`@WebMvcTest` for `/api/v1/health` UP and 503 DEGRADED, `/api/health`, `/api/v1/info`, `/api/info`)
  - `DatabaseConnectivityCheckerTest` (JDBC connectivity check & product metadata)
  - `ActuatorAndExceptionIntegrationTest` (full context MockMvc for `/actuator/health`, `/api/v1/health`, `/api/health`, `/api/v1/info`, `/api/info`, `/v3/api-docs`, and structured 404 error envelope)
- `.\mvnw.cmd package`: **PASSED** (`BUILD SUCCESS`, repackaged `target/evidara-backend-0.1.0-SNAPSHOT.jar` built).

### 3.3 Python NLP Service (`nlp-service/`)
- `.\.venv\Scripts\python.exe -m pytest -v`: **PASSED** (`4 passed` in `1.41s` — tested `/health`, `/info`, `/api/v1/info`, CORS header for `http://localhost:5173`, and structured 404 payload).
- Live Uvicorn HTTP probe (`uvicorn app.main:app --host 127.0.0.1 --port 8001`): **PASSED** (`GET /health`, `GET /info`, and `GET /api/v1/info` returned expected JSON payloads).

### 3.4 Infrastructure & PostgreSQL
- `docker compose --env-file ..\.env.example config -q`: **PASSED** (`exit code 0`).
- Local PostgreSQL 19 Windows check: `postgresql-x64-19` service is `Running` and `pg_isready -h 127.0.0.1 -p 5432` returned `127.0.0.1:5432 - accepting connections`.
- Unauthenticated `psql -w -U postgres -h localhost -p 5432 -l` failed as expected with `fe_sendauth: no password supplied`.

---

## 4. UI Layout Correction (Non-Overlapping Header Toolbar)

During desktop review, the horizontal workspace toolbar (`TopNav` containing workspace search, `Java API` status, `NLP` status, and `Researcher Workspace`) used `sticky top-0 z-20` with a fixed `h-16` height, allowing it to float over and obscure scrolled dashboard headings, metric cards, and service-health cards.

**Correction applied:**
- Updated [TopNav.tsx](file:///c:/Users/Aarti/OneDrive/Desktop/Evidara/frontend/src/components/layout/TopNav.tsx) to render in normal document flow inside a dedicated non-overlapping header strip (`flex min-h-[4rem] w-full shrink-0 items-center border-b border-border bg-white`), removing `sticky top-0 z-20` and rigid `h-16` height clipping, aligning inner content to `max-w-7xl`, and adding `flex-wrap` + `whitespace-nowrap` on status badges and the workspace profile pill for clean wrapping across desktop, tablet, and mobile widths.
- Updated [Sidebar.tsx](file:///c:/Users/Aarti/OneDrive/Desktop/Evidara/frontend/src/components/layout/Sidebar.tsx) (`lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:overflow-y-auto`) and [AppShell.tsx](file:///c:/Users/Aarti/OneDrive/Desktop/Evidara/frontend/src/layouts/AppShell.tsx) (`min-w-0 flex-1` on `<main>`) so the desktop sidebar stays anchored cleanly while `<main>` never sits behind the header toolbar.
- Extended [App.test.tsx](file:///c:/Users/Aarti/OneDrive/Desktop/Evidara/frontend/src/test/App.test.tsx) to assert the header renders without `sticky`/`fixed` positioning and preserves all toolbar controls and dashboard sections.

---

## 5. Known Limitations & Items Requiring Manual Attention

1. **Local `.env` and PostgreSQL Database Creation (Manual Developer Step):**
   - No `.env` file was created in the repository root and no database credentials were stored or guessed.
   - Before running `.\mvnw.cmd spring-boot:run`, copy `.env.example` to `.env`, set your local `DB_PASSWORD`, and create `evidara_db` in PostgreSQL 19 (`psql -U postgres -h localhost -p 5432 -c "CREATE DATABASE evidara_db;"`).
   - Consequently, live execution of Flyway `V1__create_system_metadata.sql` and live HTTP probing of `.\mvnw.cmd spring-boot:run` against local PostgreSQL 19 (`evidara_db`) were **not** executed during automated verification; backend integration tests ran against H2 in PostgreSQL compatibility mode.
2. **Spring Boot 4.2.0 Notes:**
   - Spring Boot 4.2.0 uses modularized starters (`spring-boot-starter-webmvc`, `spring-boot-starter-webmvc-test`, `spring-boot-starter-security-test`, `spring-boot-starter-flyway` + `flyway-database-postgresql`) and SpringDoc `3.2.1`.
   - `spring-boot-starter-security` logs a generated development security password on startup because authentication/user stores are intentionally deferred to Phase 2.
3. **Python Dependencies Note:**
   - `PyMuPDF` is constrained to `<1.27.0` (`PyMuPDF 1.26.7` installed) to prepare PDF capability without pulling ML/ONNX layout packages (`pymupdf4llm` / `onnxruntime`).
   - Starlette `1.10.0` emitted one deprecation warning in `pytest` regarding `httpx` vs `httpx2` in `TestClient`.
4. **Deferred Phase 2+ Features:**
   - User authentication, PDF ingestion/parsing, embeddings, `pgvector` schema migrations, RAG, claim extraction, and contradiction detection are intentionally out of scope in Phase 1.
