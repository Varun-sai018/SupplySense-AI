# SupplySense AI

[![Python 3.11+](https://img.shields.io/badge/python-3.11%20%7C%203.13-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Observability%20API-009688.svg)](https://fastapi.tiangolo.com)
[![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-4.3.1%20KRaft-231F20.svg)](https://kafka.apache.org/)
[![Apache Airflow](https://img.shields.io/badge/Apache%20Airflow-2.9.3-017CEE.svg)](https://airflow.apache.org/)
[![XGBoost](https://img.shields.io/badge/XGBoost-2.1.1-EB5424.svg)](https://xgboost.ai/)
[![MySQL 8.0](https://img.shields.io/badge/MySQL-8.0%20InnoDB-4479A1.svg)](https://www.mysql.com/)
[![React 18](https://img.shields.io/badge/React-18.3%20%7C%20Vite%205.4-61DAFB.svg)](https://react.dev/)

**SupplySense AI** is an event-conditioned data-pipeline orchestrator, dependency rule engine, and demand forecasting platform. Instead of relying on blind wall-clock (`cron`) schedules, it evaluates dataset readiness predicates and real-time operational business rules over MySQL and Kafka streams before dispatching downstream ETL and XGBoost forecasting workloads.

> **Core Principle:** *Execute downstream pipelines only when upstream dependencies are synchronized, deduplicated, and validated — never simply because a timer elapsed.*

---

## Architecture Overview

```mermaid
flowchart TD
    subgraph Ingestion["1. Data & Event Sources"]
        OlistStream["Olist Replay & Simulators\n(19,556 Part 2 Stream Orders)"]
        OrdersAPI["Operational Orders REST & Webhooks\n(Square HMAC / Store POS)"]
        CDC["Debezium 2.7.3 Binlog CDC\n+ CDCBatcher"]
        Kafka{{"Apache Kafka 4.3.1 (KRaft)\ntopic: dataset-events"}}
    end

    subgraph StateEngine["2. Transactional State & Dependency Engine"]
        MySQL[("Host MySQL 8.0 InnoDB\ndataset_metadata | dataset_events")]
        Eval["Hybrid Consumer & AST Evaluator\nALL | QUORUM (3/4) | ANY | AND/OR/NOT\nBusiness Rules A, B, C"]
        AuditLog[("pipeline_decisions\n(TRIGGER / BLOCK Audit Log)")]
    end

    subgraph Orchestration["3. Execution, ML & Self-Healing"]
        Runner["Idempotent Pipeline Runner\n(UNIQUE pipeline_name + triggering_event_id)"]
        Airflow["Apache Airflow 2.9.3 (:18080)\n6-Task DAG (supplysense_demand_forecast)"]
        LocalHandlers["LOCAL Execution Handlers\n(Feature Store, Forecast, Reorder, SIM)"]
        Reaper["Stale Execution Reaper & Retry\n(Bounded Exponential Jitter Backoff <= 3)"]
    end

    subgraph Observability["4. Observability, Governance & Web UI"]
        ObsAPI["FastAPI + Uvicorn (:8000)\nREST API + SSE EventHub Journal"]
        WebUI["React 18 + Vite UI (:5173)\nDashboard, Forecasts, Dependencies, Simulation"]
    end

    OlistStream --> Kafka
    OrdersAPI --> MySQL
    CDC --> Kafka
    Kafka --> Eval
    MySQL <--> Eval
    Eval --> AuditLog
    Eval -- TRIGGER --> Runner
    Runner --> Airflow
    Runner --> LocalHandlers
    Reaper --> Runner
    Airflow --> ObsAPI
    LocalHandlers --> ObsAPI
    AuditLog --> ObsAPI
    ObsAPI -- REST & SSE /events/stream --> WebUI
```

---

## Key System Capabilities

### 1. Multi-Condition Dependency & Rule Engine
- **`Condition ALL` (Core Triad):** Requires concurrent synchronization of `Olist_Orders`, `Olist_Order_Items`, and `Olist_Payments` before executing downstream forecasting.
- **`Condition QUORUM` (3 of 4 Regional Hubs):** Tolerates logistics delays by executing regional dispatch once at least `3` of `4` state hubs (`SP`, `RJ`, `MG`, `RS`) report ready.
- **`Condition ANY` (Payment Rails Fast-Path):** Triggers settlement pipelines immediately on arrival of Boleto, Credit Card, or Voucher payment events.
- **Configured Business Rules (`Rules A / B / C`):**
  - **Rule A (Cart Abandonment):** Evaluates rolling session drop-off (`> 25%`) during configured peak hours with cooldown suppression.
  - **Rule B (Inventory Reorder):** Evaluates `available_quantity < reorder_threshold`, online supplier status, and zero duplicate pending orders before dispatching replenishment.
  - **Rule C (Payment Failure Spike):** Monitors a rolling `50`-transaction window, raising and auto-resolving incident alerts below the configured `92%` success threshold.

### 2. Chronological XGBoost Forecasting & Empirical Benchmarking
- **Chronological Partitioning (`99,441` Olist Orders, cutoff `2018-05-28`):**
  - **Part 1 Historical Split:** `79,885` orders (`80.3%`) used for feature engineering, training (`2016-09`–`2018-02`), and validation tuning (`2018-02-19`–`2018-05-21`, `807` evaluation rows).
  - **Part 2 Stream Split:** `19,556` orders (`19.7%`) reserved for chronological Kafka replay simulation.
  - **Test Holdout Evaluation:** `14` calendar weeks (`2018-05-28`–`2018-08-27`, `770` rows across `70` forecast categories) evaluated strictly without future leakage.
- **Verified Holdout Benchmarks (`ml/results/model_comparison.json`):**
  - **Validation Split (`807` rows):** Naive `T-1` Baseline (`MAE = 7.9802`, `RMSE = 15.3196`, `R² = 0.8992`) vs. XGBoost (`MAE = 8.3003`, `RMSE = 16.6854`, `R² = 0.8804`).
  - **Test Holdout Split (`770` rows):** Naive `T-1` Baseline (`MAE = 9.4636`, `RMSE = 17.9912`, `R² = 0.8351`) vs. XGBoost (`MAE = 9.4257` / `+0.40%` MAE cut, `RMSE = 18.6006`, `R² = 0.8238`).
  - Keeping both models in run-scoped `model_comparison.json` artifacts transparently shows that while XGBoost improves holdout MAE, weekly `T-1` persistence remains a strong quadratic baseline in sparse retail series.

### 3. Live Web Observability & RBAC Approval Governance
- **Executive Dashboard (`/`):** Code-split into 6 lazy-loaded tabs covering live pipeline operations, forecast coverage summaries, historical GMV & payment rails, MySQL product catalog & SKU/price-tier charts (`73` categories, `32,951` SKUs, `3,095` sellers across `23` states), provenance transparency (`13` datasets), and live operational inventory (`106` tracked SKUs in `WH-SP-01`).
- **Demand Forecasting & Approvals (`/forecasts`):** Interactive multi-category weekly demand trajectory explorer, SKU history detail modal, validation/holdout verification tables, and a role-based (`OPERATOR` / `MANAGER` / `ADMIN`) Human-in-the-Loop replenishment approval workflow.
- **Dependency Engine (`/dependencies`):** Live rule registry fetched directly from `/api/observability/dependencies/rules`, dynamic dataset/pipeline filters, decision audit trail, and event stream inspection.
- **Executions (`/executions`), Datasets (`/datasets`), and Simulation Lab (`/simulation`):** Run-scoped artifact explorer, dataset readiness monitoring, chronological Olist replay controls, and isolated `SIM-*` end-to-end tests.

### 4. Resilience & Concurrency Guarantees
- **Deduplication & Locking:** Enforces `UNIQUE (dataset_name, source_change_id)` on `dataset_events`, InnoDB `SELECT ... FOR UPDATE SKIP LOCKED` claim semantics, and `UNIQUE (pipeline_name, triggering_event_id)` on `pipeline_executions`.
- **Self-Healing Execution Reaper:** Reconciles stale `RUNNING` jobs (`> 1800s`) against live Airflow DAG state and retries transient failures up to `3` times with jittered exponential backoff.

---

## Technology Stack

| Layer | Technology | Version / Configuration |
|---|---|---|
| **Runtime** | Python | `3.11+` / `3.13` |
| **API & Streaming Hub** | FastAPI + Uvicorn | REST + Server-Sent Events (`dashboard_events` replay journal) |
| **Event Bus & CDC** | Apache Kafka + Debezium Connect | Kafka `4.3.1` (KRaft) + Debezium `2.7.3` |
| **Database** | MySQL Server (Host) | `8.0` InnoDB (`20` SQL migrations `001`–`020`) |
| **Orchestration** | Apache Airflow + Local Runner | Airflow `2.9.3` (`LocalExecutor` on Postgres 15) + `LOCAL` dispatcher |
| **ML Engine** | XGBoost + scikit-learn + pandas | `xgboost==2.1.1`, 11 leak-free `T-1` features |
| **Frontend** | React + Vite + Tailwind + Recharts | React `18.3`, Vite `5.4`, Tailwind `3.4`, Recharts `2.12` (`React.lazy` split) |

---

## Repository Structure

```text
capstone/
├── common/                 # Shared MySQL connection pooling & utilities
├── config/                 # Environment-backed application settings
├── dags/                   # Apache Airflow DAG (supplysense_demand_forecast.py)
├── database/
│   ├── migrations/         # Sequential MySQL DDL migrations (001–020)
│   └── seeds/              # Operational inventory & supplier seed scripts
├── docs/                   # Architecture docs, IEEE papers, figures, Review-II report
├── frontend/               # React 18 + Vite web UI
│   └── src/
│       ├── api/            # Axios REST client
│       ├── components/     # Modular workspace panels & dashboard/ tab components
│       ├── hooks/          # SSE event stream lifecycle hook
│       └── pages/          # Lazy-loaded routes (Dashboard, Forecasts, Dependencies, etc.)
├── ml/
│   ├── features/           # Chronological lag & rolling feature builders
│   ├── models/             # XGBoost training & evaluation scripts
│   └── results/            # Model comparison JSONs & execution-scoped artifact dirs
├── Olist/                  # Raw Brazilian Olist e-commerce CSV dataset files
├── scripts/                # Operational demos, Olist Kafka replay, and verification CLIs
├── services/
│   ├── cdc-adapter/        # CDC event normalization, batcher & Debezium connector config
│   ├── dependency-engine/  # Hybrid MySQL/Kafka consumer, AST evaluator & Rules A/B/C
│   ├── feature_pipeline/   # Operational lag-feature computation handlers
│   ├── forecasting/        # Forward inference & holdout forecasting handlers
│   ├── observability/      # FastAPI REST API, analyst SQL service, RBAC approvals & SSE
│   ├── pipeline-runner/    # Idempotent dispatcher, stale reaper & exponential retry
│   ├── realtime-api/       # Operational POS order ingestion & webhook router
│   └── simulator/          # Isolated E2E simulation & Olist historical replay engine
├── tests/
│   ├── integration/        # 13 end-to-end MySQL, Airflow, and pipeline integration suites
│   └── unit/               # 38 unit test modules (498 unit tests)
├── .env.example            # Host environment template
├── .env.docker.example     # Container environment template
├── docker-compose.yml      # Kafka, Debezium, Postgres, and Airflow Compose stack
└── requirements.txt        # Python dependencies
```

---

## Quickstart Guide (Windows PowerShell)

### 1. Prerequisites
- **Python 3.11+**
- **Node.js 18+** & **npm**
- **MySQL 8.0** running locally on host port `3306` (`DB_NAME=supplysense`)
- **Docker Desktop** *(optional — required only for Kafka, Debezium CDC, and Airflow containers)*

### 2. Environment & Dependencies
```powershell
git clone https://github.com/Varun-sai018/SupplySense-AI.git
cd SupplySense-AI

python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
*(Configure `.env` with your local `DB_USER`, `DB_PASSWORD`, and `DB_NAME=supplysense`, and apply migrations under `database/migrations/` in numeric order `001`–`020` on initial MySQL setup.)*

### 3. Verify Host MySQL Connection
```powershell
Test-NetConnection -ComputerName 127.0.0.1 -Port 3306
```

### 4. Start Docker Infrastructure *(Optional — Kafka, Debezium & Airflow)*
```powershell
docker compose up -d
```
Starts `supplysense-kafka` (`9092`), `supplysense-debezium` (`8083`), `supplysense-postgres`, `supplysense-airflow-webserver` (`18080`), and `supplysense-airflow-scheduler`.

### 5. Start the FastAPI Backend (`:8000`)
From the repository root in **Terminal 1**:
```powershell
.\.venv\Scripts\python.exe -m uvicorn services.observability.main:app --host 127.0.0.1 --port 8000
```
- **Health Check:** `http://127.0.0.1:8000/health`
- **Swagger UI:** `http://127.0.0.1:8000/docs`

### 6. Start the React + Vite Frontend (`:5173`)
In **Terminal 2**:
```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```
- **Executive Dashboard:** `http://127.0.0.1:5173/`
- **Forecasting & Approvals:** `http://127.0.0.1:5173/forecasts`

### 7. Standalone Hybrid Dependency Worker *(Optional — Kafka/Hybrid Mode)*
In **Terminal 3** (when Kafka is running):
```powershell
.\.venv\Scripts\python.exe services\dependency-engine\main.py --transport HYBRID
```

### 8. Stopping Services
- Press `Ctrl + C` in the FastAPI, Vite, and Dependency Engine terminals.
- If Docker Compose was started: `docker compose down`

---

## Core API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Service liveness and MySQL database connectivity status |
| `GET` | `/api/observability/summary` | Execution counts, dataset readiness summary, and latest forecast run |
| `GET` | `/api/observability/executions` | Paginated execution history with durations, retries, and artifact metadata |
| `GET` | `/api/observability/executions/{id}/model-comparison` | Validation & test holdout Naive vs. XGBoost benchmark metrics |
| `GET` | `/api/observability/datasets` | Live synchronization state and versions for the `13` registered datasets |
| `GET` | `/api/observability/dependencies` | Evaluated `ALL`, `QUORUM`, and `ANY` pipeline predicates |
| `GET` | `/api/observability/dependencies/rules` | Live backend registry for Rules A, B, and C thresholds & expressions |
| `GET` | `/api/observability/dependencies/decisions` | Audit log of `TRIGGER` and `BLOCK` decisions |
| `GET` | `/api/observability/forecasts` | Forecast execution list with `has_benchmark` availability flags |
| `GET` | `/api/observability/forecasts/{id}/category-trends` | Multi-category weekly demand predictions & historical actual overlays |
| `GET` | `/api/observability/forecasts/{id}/products` | SKU-level weekly demand estimates, stock coverage, and stockout risk |
| `GET` | `/api/observability/analyst/metrics` | Live MySQL financial (`GMV`, payment rails), product (`SKU` revenue, price tiers), and provenance data |
| `GET` | `/api/observability/recommendations` | Forecast-conditioned SKU replenishment recommendations & `/approvals` queue |
| `GET` | `/api/observability/events/stream` | Server-Sent Events (SSE) live stream backed by `dashboard_events` |

---

## Testing & Verification

Run the automated Python unit test suite:
```powershell
.\.venv\Scripts\python.exe -B -m unittest discover -s tests/unit -p "test_*.py"
```
- Latest full unit run: **`498` tests executed (`493` passed, `5` conditional live-DB skips when standalone discovery checks local DB availability, `0` failures)**.

Run targeted unit or integration suites:
```powershell
# Analyst dashboard, observability & forecast tests
.\.venv\Scripts\python.exe -B -m unittest tests/unit/test_analyst_dashboard.py tests/unit/test_observability.py

# Real-time pipeline E2E integration test (requires running MySQL instance)
.\.venv\Scripts\python.exe -B -m unittest tests/integration/test_phase5_realtime_pipeline_e2e.py
```

Build the production frontend bundle (`vite build`):
```powershell
cd frontend
npm run build
```

---

## License

Released under the **MIT License**.
