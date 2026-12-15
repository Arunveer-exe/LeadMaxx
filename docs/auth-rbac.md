# Authentication & Role-Based Access Control (RBAC)

## 1. Human Authentication
- **Password Hashing**: Passwords are salted and hashed with `bcryptjs` (10 salt rounds) via `backend/src/utils/password.ts`. Plaintext passwords are never stored or returned in API responses.
- **JWT Sessions**: `POST /api/v1/auth/login` verifies credentials and signs a short-lived JWT (`JWT_EXPIRES_IN=7d`) using `JWT_SECRET` from server environment variables.
- **Server-Side Verification**: Every protected endpoint runs `authenticate` (`backend/src/middleware/auth.ts`), which verifies the Bearer JWT and re-checks the user's `is_active` and `deleted_at` status in PostgreSQL.

## 2. Role Matrix

| Role | Access Scope |
|---|---|
| `CRO` | Full access to CRO Overview, Unified Leads, Campaigns, Attribution, Insights, AI Prompt Dashboard, Lead Scoring, Investment Planner, Sales Scoreboard, Agent Control Center, and User Management (`/api/v1/users`). |
| `MARKETING_OPS` | Imports & Exports, Campaign & Spend management, Unified Leads viewing/editing. Denied CRO-only user/agent administration (`403 Forbidden`). |
| `SALES_REP` | Assigned leads, sales activity logging, and deal outcome updates. Denied Marketing imports/spend and CRO-only endpoints (`403 Forbidden`). |

## 3. Seeded Demonstration Accounts
All demo accounts share password `LeadMaxx!2026`:
- **CRO**: `cro@nexora.io`
- **Marketing Ops**: `marketing@nexora.io`
- **Sales Rep 1**: `sales1@nexora.io`
- **Sales Rep 2**: `sales2@nexora.io`

## 4. Agent Authentication & Scopes *(Milestone 8)*
External AI agents and the standalone MCP server authenticate via `X-Agent-Key` / Bearer agent keys stored as hashes in `agents`, governed by canonical scopes: `leads:read`, `insights:read`, `attribution:read`, `planner:execute`, and `crm:write`, with rate limiting and `agent_audit_logs`.
