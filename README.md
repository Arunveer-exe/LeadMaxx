# LeadMaxx — Agentic Lead Operating System

AI-powered marketing intelligence and revenue operations platform for Chief Revenue Officers (built for **Nexora Technologies**, B2B IT Services).

## Project Structure

- `frontend/` — React + TypeScript + Vite + Tailwind CSS + Recharts + TanStack Query
- `backend/` — Express + TypeScript modular monolith + Prisma ORM + PostgreSQL
- `mcp-server/` — Standalone TypeScript MCP SDK server calling authenticated backend APIs *(Milestone 8)*
- `sample-data/` — Curated public + synthetic B2B datasets *(Milestone 3)*
- `docs/` — Architecture, database schema, RBAC, attribution formulas, `DEVELOPMENT_STATUS.md`, and `skill.md`

## Local Setup

1. Copy `.env.example` to `.env` (and `backend/.env` if running Prisma CLI directly from `backend/`).
2. Configure `DATABASE_URL` with your PostgreSQL (e.g., Neon) connection string.
3. Install dependencies:
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```
4. Generate Prisma client & run migrations:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```
5. Start backend and frontend in separate terminals:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
