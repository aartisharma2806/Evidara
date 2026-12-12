# Evidara — Phase 1 Setup Checklist

Quick operational reference for initializing and verifying Phase 1 on Windows. Detailed instructions live in [DEVELOPMENT_SETUP.md](DEVELOPMENT_SETUP.md).

1. **Create `.env`:** Copy `.env.example` to `.env` and fill in `DB_PASSWORD`.
2. **Initialize PostgreSQL:** Create `evidara_db` on local PostgreSQL 19 (`localhost:5432`) or start optional Docker PostgreSQL on port `5433`.
3. **Start Java Backend:** `cd backend; .\mvnw.cmd spring-boot:run` — verify Flyway runs `V1__create_system_metadata.sql` and `/api/v1/health` returns `UP`.
4. **Start Python NLP Service:** `cd nlp-service; .\.venv\Scripts\Activate.ps1; uvicorn app.main:app --reload --port 8001` — verify `/health` returns `up`.
5. **Start Frontend:** `cd frontend; npm run dev` — open `http://localhost:5173` and verify both live service pills show `Online`.
6. **Run Automated Tests:** `npm run build` & `npm test` (`frontend`), `.\mvnw.cmd test` (`backend`), and `pytest` (`nlp-service`).
