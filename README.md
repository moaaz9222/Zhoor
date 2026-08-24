# UrbanCool AI

UrbanCool AI is an advanced urban climate analysis platform providing cooling strategies and microclimate simulations.

## Architecture

```text
+-------------------+       +-----------------------+       +-------------------+
|                   |       |                       |       |                   |
|   Next.js App     +-----> |     FastAPI Server    +-----> | PostgreSQL +      |
|   (Frontend)      |       |     (Backend API)     |       | PostGIS (DB)      |
|                   |       |                       |       |                   |
+--------+----------+       +-----------+-----------+       +-------------------+
         |                              |                             ^
         |                              v                             |
         |                  +-----------------------+                 |
         +----------------> |                       |                 |
                            |   Celery Workers      +-----------------+
                            |   (Async Tasks)       |
                            |                       |
                            +-----------+-----------+
                                        |
                                        v
                            +-----------------------+
                            |                       |
                            |        Redis          |
                            |    (Message Broker)   |
                            |                       |
                            +-----------------------+
```

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, Tailwind CSS |
| Backend API | FastAPI, Python |
| Database | PostgreSQL with PostGIS extension |
| Task Queue | Celery, Redis |
| Containerization | Docker, Docker Compose |
| Orchestration | Kubernetes |

## Quick Start

1. Clone the repository
2. Copy `.env.example` to `infra/.env` and configure variables.
3. Start the application:
```bash
cd infra
docker-compose up -d
```
4. Access the frontend at `http://localhost:3000` and API docs at `http://localhost:8000/docs`.

## Environment Variables

See `.env.example` in the project root for details on available environment variables.

## API Endpoints (Core)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create a new project |
| GET | `/api/projects/{id}` | Get project details |
| POST | `/api/tasks/simulate` | Start a background simulation task |
| GET | `/api/tasks/{id}` | Check task status |

## Project Structure

```text
├── backend/            # FastAPI application
├── frontend/           # Next.js application
├── infra/              # Infrastructure and deployment
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   └── k8s/            # Kubernetes manifests
├── .env.example
├── .gitignore
└── README.md
```

## Development Workflow

1. Ensure Docker is running.
2. Use `docker-compose up --build` for the first run or when dependencies change.
3. The frontend supports hot-reloading.
4. The backend supports hot-reloading via Uvicorn.

## Phase Roadmap

- Week 1: Initial Setup and Architecture
- Week 2: Core API and Database Modeling
- Week 3: Frontend Scaffolding and Map Integration
- Week 4: Background Tasks and Integrations
- Week 5: Advanced Analytics and Data Visualization
- Week 6: Testing, Refinement, and Polish
- Week 7: Deployment and Launch

## License

[Placeholder for License]
