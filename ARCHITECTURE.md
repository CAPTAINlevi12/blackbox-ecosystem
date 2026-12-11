# BLACKBOX Ecosystem — Architecture & Implementation Plan

> **Status:** Phase 4 (BLACKBOX Investigate) complete — ready for Phase 5 (BLACKBOX What If?).

---

## 1. Project Analysis & Hackathon MVP Strategy

**BLACKBOX** is an AI-powered experiential learning ecosystem built around five interconnected modules that share a common student profile, concept mastery engine, and AI service layer:

| # | Module | Learning Mode | MVP Priority | Deterministic Core | AI Role (Gemini) |
|---|--------|---------------|--------------|--------------------|------------------|
| 01 | **Investigate** | Problem-solving | **Highest** | Predefined incident logs, alerts, metrics, timeline & root-cause rubric | Scenario intro, contextual hints, evidence/hypothesis evaluation, final report |
| 02 | **What If?** | Hypothesis testing | **High** | Mathematical models (gravity kinematics, Ohm's law, network throughput/latency) | Principle explanations, adaptive follow-up questions |
| 03 | **Explore** | Observation | **Medium** | Webcam capture + upload fallback; concept mapping | Multimodal object recognition, component breakdown, educational Q&A |
| 04 | **Lab** | Experimentation | **Medium** | DC circuit solver (Ohm's law / series-parallel nodal analysis & fault detection) | Failure explanations, experiment guidance |
| 05 | **Construct** | Creation | **Medium** | Snap-grid / 3D component graph validation & functional simulation | Assembly error feedback & improvement suggestions |

### MVP Guiding Principles
1. **No AI-hallucinated ground truth:** Physics calculations, circuit values, connection validation, and incident root causes are computed deterministically in code. Gemini explains, hints, classifies images, and evaluates student reasoning against known ground truth.
2. **Interconnected flagship journey:** Support a continuous cross-module thread around **Electric Motor & DC Circuits** (e.g., *Explore* a motor -> *Lab* to test circuit resistance/voltage -> *Construct* to assemble a working motor circuit -> *What If?* to stress-test variables -> *Investigate* to diagnose a production failure).
3. **Parallel team development:** Isolate each module into dedicated frontend and backend folders so teammates can build concurrently without merge conflicts.

---

## 2. Project Folder Structure

```text
blackbox-ecosystem/
├── ARCHITECTURE.md
├── CONTRIBUTING.md
├── README.md
├── .gitignore
├── .github/
│   └── PULL_REQUEST_TEMPLATE.md
├── docker-compose.yml                 # Local PostgreSQL 16 service
├── docs/
│   └── architecture.md
├── frontend/                          # React + TypeScript + Vite + Tailwind CSS
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── vite.config.ts
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── vite-env.d.ts
│       ├── app/
│       │   ├── router.tsx             # Public & protected routes
│       │   ├── AuthContext.tsx        # JWT session & current user state
│       │   └── Layout.tsx             # Dark-theme shell, sidebar, topbar
│       ├── components/
│       │   ├── ui/                    # Reusable buttons, cards, badges, module icons, health pill
│       │   └── charts/                # Recharts wrappers (Phase 5+)
│       ├── data/
│       │   ├── modules.ts             # Canonical 5-module metadata & visual tokens
│       │   └── mockStudent.ts         # Phase 2 UI preview data (replaced by Phase 3/9 APIs)
│       ├── services/
│       │   ├── apiClient.ts           # Typed fetch wrapper + auth header + error normalization
│       │   ├── healthService.ts       # Phase 1 /api/v1/health client
│       │   ├── authService.ts
│       │   └── progressService.ts
│       ├── pages/
│       │   ├── LandingPage.tsx
│       │   ├── LoginPage.tsx
│       │   ├── RegisterPage.tsx
│       │   ├── DashboardPage.tsx
│       │   ├── ProfilePage.tsx
│       │   ├── ProgressPage.tsx
│       │   └── NotFoundPage.tsx
│       └── modules/                   # Module-isolated directories for parallel team ownership
│           ├── shared/                # Reusable ModuleLandingTemplate
│           ├── investigate/           # InvestigatePage, TelemetryPanel, Workbench, IncidentReportView
│           ├── what-if/
│           ├── explore/
│           ├── lab/
│           └── construct/
└── backend/                           # Python + FastAPI + SQLAlchemy + Alembic
    ├── .env.example
    ├── requirements.txt
    ├── alembic.ini
    ├── alembic/
    │   └── versions/
    ├── tests/
    └── app/
        ├── main.py                    # FastAPI app, CORS, exception handlers, router mounting
        ├── core/
        │   ├── config.py              # Pydantic Settings (DB URL, JWT secret, Gemini key, CORS)
        │   ├── database.py            # SQLAlchemy engine & session dependency
        │   ├── security.py            # Password hashing (bcrypt) & JWT creation/verification
        │   └── exceptions.py          # Standardized JSON error responses
        ├── models/                    # SQLAlchemy ORM models
        │   ├── base_types.py          # Portable UUID/JSONB column types & UTC helpers
        │   ├── user.py
        │   ├── concept.py
        │   ├── session.py
        │   ├── mastery.py
        │   └── module_records.py
        ├── schemas/                   # Pydantic v2 request/response schemas
        ├── services/                  # Shared backend services
        │   ├── ai_service.py          # Reusable Gemini API client (structured JSON, retries, fallback)
        │   ├── session_service.py     # LearningSession & SimulationRun lifecycle
        │   ├── evaluation_service.py  # Evaluation persistence & mastery triggers
        │   ├── mastery_service.py     # Measurable skill/concept mastery & recommendations
        │   ├── history_service.py     # Paginated cross-module learning history
        │   └── seed_service.py        # Canonical concept & achievement catalog seeding
        ├── api/
        │   └── v1/
        │       ├── router.py          # Versioned v1 API router
        │       ├── health.py
        │       ├── auth.py
        │       ├── users.py
        │       └── progress.py
        └── modules/                   # Module-isolated routers, engines, scenarios & prompts
            ├── investigate/           # router.py, schemas.py, scenarios.py, evaluator.py, prompts.py
            ├── what_if/               # router.py, calculators.py, prompts.py
            ├── explore/               # router.py, prompts.py
            ├── lab/                   # router.py, circuit_solver.py, challenges.py, prompts.py
            └── construct/             # router.py, validator.py, challenges.py, prompts.py
```

---

## 3. Frontend & Backend Architecture

### 3.1 Frontend Architecture
- **Framework & Styling:** React 18 + TypeScript + Vite + Tailwind CSS.
- **Visual System:** Dark-first interface (`#090B10` / `#111521` surfaces, subtle blue `#3B82F6` and violet `#8B5CF6` accents), responsive sidebar + mobile drawer, and consistent loading/empty/error states.
- **State & Data Flow:**
  - `AuthContext` holds the JWT (in memory / storage with `/auth/me` hydration on load) and redirects unauthenticated users from protected routes.
  - Real-time simulations (*What If?*, *Lab*, *Construct*) execute mathematical updates locally at 60 FPS using pure TypeScript functions so sliders/dragging feel instantaneous, then persist runs and request AI evaluation/feedback from FastAPI.
  - Cross-module transitions pass URL query context (e.g., `/modules/lab?concept=dc-circuits&from=explore`).

### 3.2 Backend Architecture
- **Framework:** FastAPI with `/api/v1` router prefix.
- **Layered Separation:**
  1. **Routers (`api/v1/`, `modules/*/router.py`):** Request validation, auth guards (`Depends(get_current_user)`), HTTP status mapping.
  2. **Domain Engines (`modules/*/calculators.py`, `circuit_solver.py`, `validator.py`, `scenarios.py`):** Deterministic math, state verification, and controlled incident data.
  3. **Shared Services (`services/`):** `AIService`, `SessionService`, `MasteryService` reused across all five modules.
  4. **Persistence (`models/`, PostgreSQL):** Normalized relational core + `JSONB` columns for flexible per-module simulation payloads.
- **Security:** API keys (`GEMINI_API_KEY`, `JWT_SECRET_KEY`, `DATABASE_URL`) reside strictly in backend environment variables and are never sent to the browser.

---

## 4. Database Schema (PostgreSQL)

```mermaid
erDiagram
    users ||--o{ learning_sessions : starts
    users ||--o{ concept_mastery : tracks
    users ||--o{ user_achievements : earns
    concepts ||--o{ learning_sessions : links
    concepts ||--o{ concept_mastery : measures
    learning_sessions ||--o{ simulation_runs : logs
    learning_sessions ||--o{ investigation_submissions : records
    learning_sessions ||--o{ explore_captures : stores
    achievements ||--o{ user_achievements : grants

    users {
        uuid id PK
        string email UK
        string username UK
        string password_hash
        string full_name
        string learning_level
        timestamp created_at
    }
    concepts {
        uuid id PK
        string slug UK
        string title
        string domain
        text description
    }
    learning_sessions {
        uuid id PK
        uuid user_id FK
        string module
        uuid concept_id FK
        string scenario_key
        string status
        jsonb state_json
        float score
        int duration_sec
        timestamp started_at
        timestamp completed_at
    }
    simulation_runs {
        uuid id PK
        uuid session_id FK
        string module
        jsonb inputs_json
        jsonb outputs_json
        timestamp created_at
    }
    investigation_submissions {
        uuid id PK
        uuid session_id FK
        string scenario_id
        jsonb selected_evidence_ids
        text hypothesis
        string root_cause_key
        float score
        jsonb ai_feedback_json
        timestamp created_at
    }
    explore_captures {
        uuid id PK
        uuid session_id FK
        string detected_object
        jsonb concepts_json
        jsonb quiz_results_json
        timestamp created_at
    }
    concept_mastery {
        uuid id PK
        uuid user_id FK
        uuid concept_id FK
        float mastery_score
        int attempts_count
        string last_module
        jsonb indicators_json
        timestamp updated_at
    }
```

### Core Tables Summary
- **`users`**: Authentication credentials, profile display name, preferred learning level (`beginner` | `intermediate` | `advanced`).
- **`concepts`**: Canonical concept registry (e.g., `electric-motor`, `ohms-law`, `gravity-motion`, `network-reliability`, `production-outage`) used to connect modules.
- **`learning_sessions`**: Unified activity record across all 5 modules (`module` in `investigate | what_if | explore | lab | construct`, `status` in `in_progress | completed | abandoned`).
- **`simulation_runs`**: Persists parameter inputs & calculated outputs for *What If?*, *Lab*, and *Construct* tests.
- **`investigation_submissions`**: Stores collected evidence IDs, student hypothesis, chosen root cause, deterministic score, and structured Gemini evaluation.
- **`explore_captures`**: Stores recognized object metadata, extracted engineering concepts, and follow-up quiz outcomes (stores metadata/results, not raw continuous video).
- **`concept_mastery`**: Unique `(user_id, concept_id)` row storing measurable performance indicators (not binary completion flags) and updated after every evaluated run/submission.
- **`achievements` & `user_achievements`**: Milestone tracking across modules.

---

## 5. API Endpoints (v1)

All endpoints are prefixed with `/api/v1`. Protected routes require `Authorization: Bearer <jwt>`.

### System & Auth
| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `GET` | `/health` | Public | Verify API & PostgreSQL connectivity (`SELECT 1`) |
| `GET` | `/health/ready` | Public | Readiness probe returning `503` when DB is unreachable |
| `POST` | `/auth/register` | Public | Create user account + return JWT |
| `POST` | `/auth/login` | Public | Verify credentials + return JWT |
| `GET` | `/auth/me` | Protected | Fetch current student profile |
| `PATCH` | `/users/me` | Protected | Update profile / learning level |

### Shared Progress, Sessions & Unified Engine
| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `GET` | `/progress/summary` | Protected | Dashboard stats (sessions, average mastery, active streak, module breakdown) |
| `GET` | `/progress/history` | Protected | Paginated recent activity across all 5 modules |
| `GET` | `/progress/mastery` | Protected | Concept-by-concept mastery scores and indicators |
| `GET` | `/progress/recommendations` | Protected | Next suggested module/scenario based on mastery gaps & cross-module links |
| `POST` | `/sessions` | Protected | Start a learning session for a module + optional `concept_slug` |
| `PATCH` | `/sessions/{session_id}` | Protected | Save session state or mark completed |
| `POST` | `/sessions/{session_id}/runs` | Protected | Record simulation run inputs & calculated outputs |
| `POST` | `/sessions/{session_id}/evaluations` | Protected | Record evaluation score/indicators & update concept mastery |
| `GET` | `/ai/status` | Protected | Report Gemini availability & model name without exposing API key |

### Module 01: Investigate
| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `GET` | `/investigate/scenarios` | Protected | List available incident scenarios |
| `GET` | `/investigate/scenarios/{scenario_id}` | Protected | Fetch controlled logs, network metrics, alerts & timeline events |
| `POST` | `/investigate/scenarios/{scenario_id}/explain` | Protected | Generate AI scenario briefing & investigation tips |
| `POST` | `/investigate/sessions/{session_id}/hint` | Protected | Generate contextual AI hint grounded in collected evidence |
| `POST` | `/investigate/sessions/{session_id}/submit` | Protected | Deterministically score root cause + evidence, then generate AI evaluation & incident report |

### Module 02: What If?
| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `GET` | `/what-if/simulations` | Protected | List Gravity, Electrical (Ohm's Law), and Network simulation definitions |
| `POST` | `/what-if/sessions/{session_id}/run` | Protected | Compute/verify mathematical outputs and persist run |
| `POST` | `/what-if/sessions/{session_id}/questions` | Protected | Generate AI principle explanation & follow-up hypothesis questions from actual run data |

### Module 03: Explore
| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `POST` | `/explore/analyze` | Protected | Submit single captured/uploaded image -> Gemini Vision object ID, components, principles & concept links |
| `POST` | `/explore/sessions/{session_id}/quiz` | Protected | Grade understanding questions and update `concept_mastery` |

### Module 04: Lab
| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `GET` | `/lab/challenges` | Protected | List DC circuit experiment challenges |
| `POST` | `/lab/simulate` | Protected | Run DC circuit solver on component graph; return node voltages, currents, LED state & wiring faults |
| `POST` | `/lab/sessions/{session_id}/evaluate` | Protected | Verify challenge objectives + generate AI explanation of why circuit worked or failed |

### Module 05: Construct
| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| `GET` | `/construct/challenges` | Protected | List guided assembly challenges and component catalog |
| `POST` | `/construct/sessions/{session_id}/validate` | Protected | Validate component placement, connections & system behavior |
| `POST` | `/construct/sessions/{session_id}/feedback` | Protected | Generate AI feedback on assembly errors and system interactions |

---

## 6. Cross-Module Data Sharing Design

1. **Canonical Concept Graph (`concepts`):** Every scenario, simulation, circuit challenge, construction blueprint, and camera-recognized object maps to one or more concept slugs (e.g., `ohms-law`, `electric-motor`, `network-latency`, `fault-diagnosis`).
2. **Evidence-Based Mastery Calculation (`MasteryService`):**
   - Mastery is **not** marked 100% on completion. It combines weighted measurable indicators:
     - *Investigate:* % of critical evidence cited + root-cause accuracy - hint penalty.
     - *What If?:* Range of variables explored + correct answers to AI-generated prediction questions.
     - *Lab / Construct:* Valid functional topology achieved + minimal fault retries.
     - *Explore:* Concept identification + comprehension quiz score.
   - Formula updates `concept_mastery` incrementally (`0.0`–`100.0`) and logs which modules contributed.
3. **Contextual Cross-Module Links:** Each module API response includes `related_modules` resolved via shared `concept_id`s, enabling one-click transitions (e.g., *Explore* detects an electric motor -> suggests *Lab: Motor Circuit Resistance* or *Construct: Assemble DC Motor*).

---

## 7. Reusable AI Service Layer (`AIService`)

```text
Module Router ──▶ Module Prompt Builder (prompts.py) ──▶ AIService.generate_structured()
                                                               │
                    ┌──────────────────────────────────────────┴──────────────────────────────────────────┐
                    ▼                                                                                     ▼
        Gemini API (google-genai)                                                          Deterministic Fallback
     - response_schema (Pydantic)                                                        - Cached / template response
     - timeout + retry (exponential)                                                     - Keeps demo working offline
     - multimodal support (Explore)                                                        or if quota is exhausted
```

### Design Rules for `AIService`
- **Single entry point:** `backend/app/services/ai_service.py` owns the `google-genai` client, model selection (`gemini-2.5-flash` default for low latency, configurable via env), timeouts, and structured JSON parsing into Pydantic models.
- **Prompt isolation:** `AIService` contains zero module-specific business logic. Each module defines its own `prompts.py` and Pydantic output schema.
- **Grounded prompts:** Prompts always receive deterministic facts (e.g., calculated Ohm's law outputs, actual circuit wiring faults, or the scenario's verified evidence list) so the AI explains and coaches without inventing answers.

---

## 8. Required Libraries & Dependencies

### Frontend (`frontend/package.json`)
- **Core:** `react`, `react-dom`, `typescript`, `vite`
- **Routing & Styling:** `react-router-dom`, `tailwindcss`, `postcss`, `autoprefixer`, `lucide-react`
- **Data Visualization & 3D:** `recharts`, `three`, `@types/three`
- **Validation / HTTP:** `zod` (plus native `fetch` wrapper or `axios`)

### Backend (`backend/requirements.txt`)
- **Web & Validation:** `fastapi`, `uvicorn[standard]`, `pydantic`, `pydantic-settings`, `python-multipart`
- **Database:** `sqlalchemy`, `psycopg[binary]`, `alembic`
- **Auth & Security:** `pyjwt`, `pwdlib[bcrypt]` (or `passlib[bcrypt]`)
- **AI:** `google-genai`
- **Testing:** `pytest`, `httpx`

---

## 9. Phased Implementation Plan

| Phase | Deliverable | Exit Verification |
|-------|-------------|-------------------|
| **Phase 0** | `ARCHITECTURE.md` & repo alignment | Architecture approved by user |
| **Phase 1** | React+TS+Tailwind & FastAPI+PostgreSQL skeleton, `/health`, CORS, `.env.example` | Frontend & backend boot; `/api/v1/health` confirms DB connection |
| **Phase 2** | Dark-theme UI shell, landing, auth pages, dashboard, sidebar, 5 module landing pages | Responsive navigation & reusable UI verified |
| **Phase 3** | JWT auth, bcrypt hashing, user profiles, session/mastery models, Alembic migrations, `AIService` | Auth & protected endpoints tested with `pytest` |
| **Phase 4** | **Investigate** full end-to-end production outage scenario + AI evaluation | Complete investigation flow & rubric grading tested |
| **Phase 5** | **What If?** Gravity, Electrical (Ohm's Law), Network live math sims + Recharts + AI follow-ups | Real-time calculations & graphs verified |
| **Phase 6** | **Explore** webcam capture + upload fallback + Gemini Vision breakdown + quiz | Camera permission handling & image analysis verified |
| **Phase 7** | **Lab** interactive DC circuit workspace + deterministic solver + challenges | Circuit readings & fault detection verified |
| **Phase 8** | **Construct** interactive component assembly + Three.js/grid view + validation + AI feedback | Guided assembly challenge builds & passes tests |
| **Phase 9** | Unified concept mastery, cross-module handoffs, adaptive recommendations & achievements | End-to-end multi-module motor journey persists mastery |
| **Phase 10** | Full QA, responsive/error polish, Vercel + Render + managed PostgreSQL deploy, demo script | Live HTTPS deployment & hackathon demo verified |

---

## 10. Technical Risks & Alternatives

| Risk | Impact | Mitigation / Alternative |
|------|--------|--------------------------|
| **Webcam blocked over HTTP in production** | *Explore* camera feed fails outside `localhost` | Deploy frontend on **Vercel** (automatic HTTPS) and keep **file upload fallback** first-class. |
| **Gemini API latency or rate limits during live demo** | Hints/evaluations stall UI | Use fast `gemini-2.5-flash`, enforce strict timeouts + JSON schema, and implement deterministic template fallbacks in `AIService`. |
| **DC circuit solver edge cases in *Lab*** | Incorrect currents or singular matrices on shorted/open circuits | Scoped to basic DC components (Battery, Resistor, LED, Switch, Wire, Ammeter, Voltmeter); explicitly detect open circuits & short circuits before solving resistive loops. |
| **Full 3D CAD scope creep in *Construct*** | Broken drag-and-drop & slow team progress | Use a clean **2D snap-grid / topology builder** paired with a focused **Three.js 3D live preview**, rather than freeform 3D CAD manipulation. |
| **Three.js / React peer dependency conflicts** | Build failures during Phase 1 or Phase 8 | Use vanilla `three` inside a clean React `useRef` canvas wrapper (zero React version coupling, smaller bundle). |
| **Hackathon merge conflicts across teammates** | Lost time integrating modules | Enforce `modules/<name>/` isolation and PRs into `main` per [CONTRIBUTING.md](CONTRIBUTING.md). |
