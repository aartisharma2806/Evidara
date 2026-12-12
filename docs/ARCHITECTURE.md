# Evidara — System Architecture (Phase 1)

## 1. Architectural Vision

Evidara is a **Scientific Evidence & Contradiction Intelligence** platform rather than a generic PDF chatbot. Every scientific comparison and contradiction flag produced in future phases must remain anchored to structured experimental claims and verifiable verbatim source passages.

To support strict domain governance alongside specialized NLP processing, Evidara adopts a **pragmatic modular architecture** with two backend runtimes and one web frontend—avoiding unnecessary microservice fragmentation.

```text
+-------------------------------------------------------------------+
|                     React + TypeScript Frontend                   |
|                 Vite + Tailwind CSS + shadcn/ui                   |
|                      http://localhost:5173                        |
+------------------------+-----------------------+------------------+
                         |                       |
          REST / JSON    |                       | REST / JSON (Diagnostics)
          (Primary API)  v                       v
+--------------------------------+     +----------------------------+
|    Java 25 / Spring Boot 4.2   |     |  Python 3.12 / FastAPI     |
|    Primary Business Backend    |---->|  Specialized NLP Service   |
|    http://localhost:8080       |     |  http://localhost:8001     |
+----------------+---------------+     +----------------------------+
                 |
                 | JDBC / Spring Data JPA / Flyway
                 v
+--------------------------------+
|        PostgreSQL 19           |
|      Database: evidara_db      |
|  (pgvector planned Phase 2+)   |
+--------------------------------+
```

---

## 2. Service Boundaries & Responsibilities

### 2.1 Frontend (`frontend/`)
- **Stack:** React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui components, React Router, Axios, Lucide icons.
- **Directory structure:**
  - `src/app/` — Application root and route definitions (`App.tsx`, `routes.tsx`).
  - `src/layouts/` — Responsive workspace layout shell (`AppShell.tsx`).
  - `src/components/` — Reusable UI primitives (`ui/`), navigation (`layout/`), and state/metric components (`common/`).
  - `src/pages/` — `DashboardPage`, `ResearchLibraryPage`, `ClaimAnalysisPage`, `EvidenceExplorerPage`, `ComparisonsPage`, `ResearchProjectsPage`, `SettingsPage`, and `LandingPage`.
  - `src/services/` — Typed Axios clients (`apiClient.ts`, `systemService.ts`).
  - `src/hooks/` — Service status hook (`useSystemStatus.ts`).
  - `src/types/` & `src/lib/` — TypeScript contracts, `cn()` utility, and clearly labeled Phase 1 placeholder data (`demoData.ts`).
- **Phase 1 rule:** Clearly distinguishes static demo placeholders (`Demo Data`) from live backend/NLP service telemetry.

### 2.2 Primary Business Backend (`backend/`)
- **Stack:** Java 25, Spring Boot 4.2.0, Maven + Maven Wrapper, Spring Web MVC, Spring Data JPA, Spring Security (foundation only), PostgreSQL JDBC Driver, Flyway, Bean Validation, Spring Boot Actuator, SpringDoc OpenAPI 3.2.x.
- **Package layout (`com.evidara`):**
  - `config/` — Validated `AppProperties`, environment-based `CorsConfig`, `OpenApiConfig`, and Phase 1 stateless `SecurityConfig`.
  - `controller/` — `SystemController` exposing `/api/v1/health`, `/api/health`, `/api/v1/info`, and `/api/info`.
  - `service/` — `SystemStatusService` aggregating service metadata and health status.
  - `health/` — `DatabaseConnectivityChecker` (`SELECT 1` JDBC probe + latency measurement) and `EvidaraHealthIndicator` (`org.springframework.boot.health.contributor.HealthIndicator`).
  - `entity/` & `repository/` — Minimal `SystemMetadata` JPA entity and repository backed by Flyway migration `V1__create_system_metadata.sql`.
  - `dto/` — Consistent response envelope (`ApiResponse<T>`), `ApiError`, `HealthResponse`, `DatabaseHealthDto`, and `AppInfoResponse`.
  - `exception/` — `EvidaraException`, `ResourceNotFoundException`, and `GlobalExceptionHandler` (`@RestControllerAdvice`).
- **Domain ownership:** Java remains the authoritative system of record for users, projects, papers, claims, comparisons, and relational metadata.

### 2.3 Python NLP Service (`nlp-service/`)
- **Stack:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, `pydantic-settings`, `PyMuPDF` (installed as a dependency for Phase 2 PDF extraction), Pytest.
- **Module layout (`app/`):**
  - `main.py` — `create_app()` factory configuring logging, CORS, exception handlers, and routes.
  - `core/` — Pydantic `Settings` (`config.py`) and logging setup (`logging.py`).
  - `api/` — `routes.py` exposing `GET /health`, `GET /info`, and `GET /api/v1/info`.
  - `services/` — `status_service.py` providing structured Phase 1 health and metadata payloads.
  - `schemas/` — Pydantic response and error schemas (`system.py`).
  - `utils/` — Custom exceptions and FastAPI exception handlers (`exceptions.py`).
- **Domain boundary:** Python handles only specialized document parsing, section segmentation, claim extraction, and semantic retrieval tasks in future phases; it does not duplicate relational business logic owned by Java.

---

## 3. Database & pgvector Readiness

- **Database:** PostgreSQL 19 (`evidara_db`).
- **Migrations:** Managed exclusively by **Flyway** (`spring.jpa.hibernate.ddl-auto=validate`).
- **Phase 1 Schema:** Only `system_metadata` is created (`V1__create_system_metadata.sql`) to verify end-to-end Flyway execution and JPA entity mapping without prematurely locking down domain schemas.
- **pgvector Strategy:** Semantic passage retrieval will require vector storage in Phase 2+.
  - In **Mode B (Docker Compose)**, `infrastructure/docker-compose.yml` uses `pgvector/pgvector:pg19` so the `vector` extension is pre-packaged when enabled in future migrations.
  - In **Mode A (Local Windows PostgreSQL 19)**, standard PostgreSQL 19 runs natively without requiring `pgvector` in Phase 1; before enabling vector migrations in Phase 2+, install the Windows `pgvector` extension for PostgreSQL 19 or switch to the containerized `pgvector` service.

---

## 4. Phase 1 Scope Boundaries

The following capabilities are **explicitly out of scope** in Phase 1:
- User authentication / authorization enforcement (Spring Security dependencies are prepared only)
- PDF file upload, parsing, or scraping
- LLM integrations, AI agents, embeddings, or vector search
- Automated claim extraction, contradiction detection, or research gap generation
- Billing or subscriptions
