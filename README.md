# BLACKBOX Ecosystem

**The Experiential Learning Ecosystem** — an interactive STEM and engineering platform built around learning by doing, experimenting, making mistakes, and solving problems.

## Core Modules

| # | Module | Learning Approach | Purpose |
|---|--------|-------------------|---------|
| 01 | **Investigate** | Problem-solving | Find, diagnose, and solve system failures |
| 02 | **Explore** | Observation | Inspect and understand real-world objects and systems |
| 03 | **Lab** | Experimentation | Conduct controlled virtual experiments |
| 04 | **Construct** | Creation | Assemble and test functional virtual systems from scratch |
| 05 | **What If?** | Hypothesis testing | Change real-world variables and observe consequences |

### Interconnected Experience
Modules are designed to share state and concepts—for example, a student can **Explore** an electric motor, enter **Lab** to experiment with its circuit, use **Construct** to assemble one, and enter **Investigate** to diagnose why it stopped working.

---

## Hackathon Team Setup

### 1. Clone the repository
```bash
git clone https://github.com/CAPTAINlevi12/blackbox-ecosystem.git
cd blackbox-ecosystem
```

> **Access note:** This repository starts as **Private** so only invited team members can view and push. If you don't have access yet, ask the repo owner (`CAPTAINlevi12`) to add your GitHub username under **Settings → Collaborators**, then accept the email/GitHub invite.

### 2. Collaboration workflow & Architecture
- See [ARCHITECTURE.md](ARCHITECTURE.md) for the complete Phase 0 system architecture, database schema, API design, and tech stack.
- See [CONTRIBUTING.md](CONTRIBUTING.md) for our branching strategy, module ownership guidelines, and PR checklist.
- See [docs/architecture.md](docs/architecture.md) for the concise module overview and cross-module concept flow.

### 3. Local Development Setup (Phase 1)

#### Prerequisites
- **Node.js** 20+ and **npm**
- **Python** 3.11+
- **PostgreSQL** 15+ (local installation, Docker, or a managed PostgreSQL database)

#### 1. Start PostgreSQL
If you have PostgreSQL installed locally, create a database named `blackbox`.  
Or, with Docker Desktop:
```bash
docker compose up -d
```

#### 2. Configure & Run Backend (`backend/`)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env with your PostgreSQL credentials in DATABASE_URL, then apply migrations:
.\.venv\Scripts\alembic.exe upgrade head
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
Health check endpoints:
- `GET http://127.0.0.1:8000/api/v1/health` — returns API + database status (`SELECT 1`)
- `GET http://127.0.0.1:8000/api/v1/health/ready` — returns HTTP `503` if database is unreachable

Run backend tests:
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

#### 3. Configure & Run Frontend (`frontend/`)
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Open `http://localhost:5173` — the Phase 1 verification screen automatically queries `/api/v1/health` and displays live Backend API and Database status.

Build frontend for production check:
```powershell
cd frontend
npm run build
```

---

### 4. Development Progress Tracker
- [x] **Phase 0:** Architecture and planning ([ARCHITECTURE.md](ARCHITECTURE.md))
- [x] **Phase 1:** Foundation and setup
- [x] **Phase 2:** Dashboard and UI
- [x] **Phase 3:** Authentication and shared services
- [ ] **Phase 4:** Investigate
- [ ] **Phase 5:** What If?
- [ ] **Phase 6:** Explore
- [ ] **Phase 7:** Lab
- [ ] **Phase 8:** Construct
- [ ] **Phase 9:** Unified AI learning engine
- [ ] **Phase 10:** Integration and deployment
