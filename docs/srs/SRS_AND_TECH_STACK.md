# SRBIS — Software Requirements Specification & Technology Stack Baseline

## 1. Introduction

### 1.1 Purpose
Define the functional and non-functional requirements, architecture, and technology stack baseline for the Smart Retail Business Intelligence System (SRBIS).

### 1.2 Scope
Web-based, multi-tenant, multi-branch supermarket management and business intelligence platform targeting supermarkets in Rwanda (default currency: RWF).

### 1.3 Document Conventions
- `FR`: Functional Requirement
- `NFR`: Non-Functional Requirement
- `BR`: Business Rule
- `UC`: Use Case
- `ASM`: Assumption
- `CON`: Constraint
- Priorities: **Must**, **Should**, **Could**

## 2. Overall System Description

### 2.1 Architecture Overview
SRBIS uses a **Modular Monolith + Independent AI Service** architecture:
- **Frontend (`apps/web`):** Next.js + TypeScript + Tailwind CSS + shadcn/ui + TanStack Query + Recharts
- **Backend API (`apps/api`):** NestJS + TypeScript + Prisma ORM + BullMQ + Socket.IO + Swagger
- **Database:** PostgreSQL (single source of truth, multi-tenant via `tenant_id` + Row-Level Security)
- **Cache & Queues:** Redis
- **AI Service (`apps/ai-service`):** Python + FastAPI + Scikit-learn + Pandas + NumPy + MLxtend

### 2.2 Multi-Tenant Business Structure
Each supermarket business is a **Tenant** (`tenant_id`) with one or more **Branches** (`branch_id`). Tenant isolation is enforced at both the NestJS API layer and PostgreSQL Row-Level Security (RLS) layer.

### 2.3 Main System Roles
1. Platform Super Administrator
2. Business Owner
3. Business Administrator
4. Branch Manager
5. Cashier
6. Inventory Officer
7. Procurement Officer
8. Business Analyst

## 3. Technology Stack Baseline (v1.0)

| Layer | Selected Technology |
| :--- | :--- |
| Frontend | Next.js (TypeScript) |
| Styling & UI | Tailwind CSS, shadcn/ui, Lucide React |
| Data Fetching & Forms | TanStack Query, React Hook Form, Zod |
| Charts | Recharts |
| Backend | NestJS (TypeScript) |
| ORM | Prisma |
| Database | PostgreSQL (with RLS) |
| Cache & Jobs | Redis + BullMQ |
| Real-time | Socket.IO |
| API Docs | Swagger / OpenAPI |
| AI Language & API | Python + FastAPI |
| ML & Data | Scikit-learn, Pandas, NumPy, MLxtend, Statsmodels |
| Auth & Security | JWT + Passport, Argon2id, Helmet, Rate Limiting |
| Monorepo & Tooling | pnpm, Turborepo, Docker, Docker Compose, GitHub Actions |
| Testing | Jest, Pytest, Playwright |
| Object Storage | MinIO / S3-compatible |

## 4. Technology-to-Requirement Traceability

| Requirement | Technology |
| :--- | :--- |
| Multi-branch web management | Next.js + NestJS |
| Barcode POS | Next.js + NestJS |
| Secure business data | PostgreSQL + RLS |
| Inventory tracking | PostgreSQL + Prisma |
| Real-time stock updates | Socket.IO |
| Sales analytics | PostgreSQL + Recharts |
| Background AI processing | Redis + BullMQ |
| Sales & stock anomaly detection | Python + Scikit-learn |
| Purchasing pattern analysis | Python + MLxtend |
| Demand forecasting | Python + Scikit-learn / Statsmodels |
| Deployment | Docker + GitHub Actions |
