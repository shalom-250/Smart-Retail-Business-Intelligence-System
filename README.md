# SRBIS — Smart Retail Business Intelligence System

An AI-Powered Multi-Branch Supermarket Management, Sales Analytics, Inventory Monitoring, and Demand Forecasting Platform.

## Project Information

| Field | Value |
| :--- | :--- |
| **Project Acronym** | SRBIS |
| **Project Category** | Business Information System |
| **Domain** | Retail and Business Intelligence |
| **Target Industry** | Supermarkets |
| **Deployment Model** | Web-based application |
| **Architecture** | Modular monolith + independent AI service, multi-tenant, multi-branch |
| **Intelligence** | AI and Machine Learning |
| **Primary Currency** | Rwandan Franc (RWF) |
| **Target Country** | Rwanda |

## Repository Structure

```text
apps/
  web/          # Next.js + TypeScript + Tailwind CSS frontend
  api/          # NestJS + TypeScript + Prisma backend API
  ai-service/   # Python + FastAPI + Scikit-learn AI/ML service
packages/
  ui/           # Shared UI utilities/components
  types/        # Shared TypeScript types
  validation/   # Shared Zod validation schemas
  config/       # Shared TSConfig & environment helpers
  eslint-config/# Shared ESLint configuration
infrastructure/
  docker/       # Dockerfiles & service configs
  database/     # PostgreSQL initialization / RLS scripts
  deployment/   # Deployment manifests & CI/CD helpers
docs/
  project-concept/
  srs/
  sad/
  diagrams/
  api/
```

## Quick Start (Docker Compose)

```bash
cp .env.example .env
docker compose up --build
```

## Local Development

```bash
pnpm install
pnpm dev
```

For the Python AI service:

```bash
cd apps/ai-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
