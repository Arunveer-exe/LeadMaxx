# LeadMaxx System Architecture

LeadMaxx is structured as a **modular monolith** backend with a separate **MCP server process**, serving a React + TypeScript SPA and authenticated AI agents for **Nexora Technologies** (B2B IT Services).

## High-Level Components

```
Frontend (React + Vite + Tailwind + Recharts + TanStack Query)
   │  REST JSON + JWT (/api/*)
   ▼
Backend Modular Monolith (Express + TypeScript + Zod)
   ├── Routes -> Middleware (JWT, RBAC, Agent Key + Scope, Rate Limit, Audit)
   ├── Controllers -> Core Services (Ingestion, Attribution, Scoring, Planner, Insights, CRM, Learning)
   └── Prisma ORM -> PostgreSQL (INR base currency, UUID PKs, NUMERIC(14,2))
   ▲
   │  Authenticated Agent JSON (/api/agent/*, X-Agent-Key / Bearer)
   │
Standalone MCP Server (mcp-server/, Official TypeScript MCP SDK)
   ▲
   │  stdio / Streamable HTTP
   │
External AI Clients (Claude Desktop, Cursor, IDE Agents)
```

## Key Design Decisions

1. **Single Source of Truth**: All attribution, lead scoring, diminishing-returns planning, and CRM synchronization logic resides in `backend/src/services/`. Neither the React frontend nor `mcp-server/` duplicates business math.
2. **Safe LLM Boundary**: User prompts in the AI Prompt Dashboard are mapped by the LLM strictly to a whitelisted operation + validated parameters (`Zod`). Raw LLM-generated SQL is never executed against PostgreSQL.
3. **Standardized Agent Scopes**: Both `/api/agent/*` and MCP tools enforce five canonical scopes: `leads:read`, `insights:read`, `attribution:read`, `planner:execute`, and `crm:write`.
4. **Extensible Connectors**: Marketing sources (`META_ADS`, `GOOGLE_ADS`, `LINKEDIN_ADS`, `WEBSITE_FORMS`, `OFFLINE_EVENTS`, `UNKNOWN`) and CRM providers (`MOCK_CRM`, `HUBSPOT`, `SALESFORCE`) sit behind clean adapter contracts.
