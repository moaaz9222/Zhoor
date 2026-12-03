<div align="center">

# 🌿 Zhoor — Autonomous Urban Microclimate Assistant

**Parcel-Level Cooling & Irrigation Planning Engine (FortyGuard Hackathon 2026) with FastAPI, PostGIS, Celery, Next.js & Kubernetes**

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-PostGIS-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgis.net)
[![Celery](https://img.shields.io/badge/Celery-Redis-37814A?style=for-the-badge&logo=celery&logoColor=white)](https://docs.celeryq.dev)
[![Docker](https://img.shields.io/badge/Docker_%26_K8s-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com)

</div>

---

## 🎯 Overview

Built for the **FortyGuard Hackathon 2026**, **Zhoor (UrbanCool AI)** converts municipal climate briefs into parcel-level cooling and pre-dawn irrigation plans—incorporating thermal impact calculations and species selection within **$10K–$2M municipal budget constraints**.

---

## 🏗️ Architecture

```mermaid
flowchart LR
    UI[Next.js + Mapbox Frontend] --> API[FastAPI Backend]
    API --> DB[(PostgreSQL + PostGIS)]
    API --> REDIS[(Redis Broker)]
    REDIS --> WORKER[Celery Async Workers<br/>Microclimate Simulation & AI Planning]
    WORKER --> DB
```

---

## 🚀 Quick Start

```bash
cp .env.example infra/.env
cd infra
docker compose up --build -d
```

- **Frontend:** `http://localhost:3000`
- **Backend API Docs:** `http://localhost:8000/docs`
