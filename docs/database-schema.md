# LeadMaxx Database Schema Overview

PostgreSQL schema managed via Prisma ORM (`backend/prisma/schema.prisma`).

## Core Conventions

- **Primary Keys**: `UUID` (`@default(uuid())`) across all 21 tables.
- **Financial Precision**: `NUMERIC(14,2)` in `INR` base currency (`DEFAULT_CURRENCY = 'INR'`), `NUMERIC(8,4)` for attribution weights.
- **Deduplication**: `leads.email_normalized` (`UNIQUE`) is the primary match key; `leads.phone_normalized` (digits-only, min 7 digits) is the secondary signal with a cross-person conflict guard.
- **Provenance**: `leads` preserves `original_channel_id`, `original_campaign_id`, and `channel_type` (`ATL`/`BTL`/`TTL`); `lead_interactions` stores every chronological touchpoint with `channel_type` and `idempotency_key`.
- **Pipeline vs. Won Revenue**: `deals.pipeline_value` tracks active/quoted contract value (counted in Open Pipeline only for open stages); `deals.won_value` records signed contract revenue (`> 0` only when `stage = 'CLOSED_WON'`).

## Table Groups

1. **Auth & RBAC**: `users`, `roles`, `user_roles`
2. **Marketing & Spend**: `channels`, `campaigns`, `campaign_spends`
3. **Ingestion & Leads**: `import_jobs`, `leads`, `lead_interactions`, `lead_assignments`
4. **Sales Pipeline**: `deals`, `sales_activities`
5. **Attribution**: `attribution_runs`, `attribution_results`
6. **Agent Security**: `agents`, `agent_permissions`, `agent_audit_logs`
7. **CRM & Learning**: `crm_connections`, `crm_sync_logs`, `scoring_configurations`, `learning_records`
