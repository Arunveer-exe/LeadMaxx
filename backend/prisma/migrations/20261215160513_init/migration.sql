-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" VARCHAR(150) NOT NULL,
    "title" VARCHAR(120),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" UUID NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "assigned_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "channels" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "classification" VARCHAR(10) NOT NULL,
    "connector_type" VARCHAR(50) NOT NULL DEFAULT 'CSV_IMPORT',
    "base_quality_score" INTEGER NOT NULL DEFAULT 10,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "channels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" UUID NOT NULL,
    "external_campaign_id" VARCHAR(120),
    "channel_id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "objective" VARCHAR(100),
    "funnel_focus" VARCHAR(10) NOT NULL DEFAULT 'TOFU',
    "target_industry" VARCHAR(100),
    "status" VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    "planned_budget" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "start_date" DATE NOT NULL,
    "end_date" DATE,
    "is_synthetic" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_spends" (
    "id" UUID NOT NULL,
    "campaign_id" UUID NOT NULL,
    "spend_month" DATE NOT NULL,
    "amount" DECIMAL(14,2) NOT NULL,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "spend_type" VARCHAR(30) NOT NULL DEFAULT 'MEDIA',
    "notes" TEXT,
    "import_job_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "campaign_spends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_jobs" (
    "id" UUID NOT NULL,
    "uploaded_by" UUID NOT NULL,
    "import_type" VARCHAR(40) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "file_format" VARCHAR(10) NOT NULL,
    "status" VARCHAR(30) NOT NULL,
    "total_rows" INTEGER NOT NULL DEFAULT 0,
    "inserted_rows" INTEGER NOT NULL DEFAULT 0,
    "updated_rows" INTEGER NOT NULL DEFAULT 0,
    "duplicate_rows" INTEGER NOT NULL DEFAULT 0,
    "failed_rows" INTEGER NOT NULL DEFAULT 0,
    "error_report" JSONB,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ,

    CONSTRAINT "import_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leads" (
    "id" UUID NOT NULL,
    "full_name" VARCHAR(150) NOT NULL,
    "email" VARCHAR(255),
    "email_normalized" VARCHAR(255),
    "phone" VARCHAR(50),
    "phone_normalized" VARCHAR(30),
    "company_name" VARCHAR(200) NOT NULL,
    "industry" VARCHAR(100) NOT NULL,
    "company_size" VARCHAR(50),
    "employee_count" INTEGER,
    "job_designation" VARCHAR(120),
    "original_channel_id" UUID NOT NULL,
    "original_campaign_id" UUID,
    "channel_type" VARCHAR(10) NOT NULL DEFAULT 'BTL',
    "funnel_stage" VARCHAR(10) NOT NULL DEFAULT 'TOFU',
    "lead_status" VARCHAR(30) NOT NULL DEFAULT 'NEW',
    "lead_score" INTEGER NOT NULL DEFAULT 0,
    "score_tier" VARCHAR(20) NOT NULL DEFAULT 'LOW',
    "score_explanation" TEXT,
    "score_breakdown" JSONB,
    "enrichment_data" JSONB,
    "assigned_salesperson_id" UUID,
    "external_crm_id" VARCHAR(120),
    "is_synthetic" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lead_interactions" (
    "id" UUID NOT NULL,
    "lead_id" UUID NOT NULL,
    "channel_id" UUID NOT NULL,
    "campaign_id" UUID,
    "channel_type" VARCHAR(10) NOT NULL,
    "interaction_type" VARCHAR(50) NOT NULL,
    "funnel_stage_at_touch" VARCHAR(10) NOT NULL DEFAULT 'TOFU',
    "utm_source" VARCHAR(100),
    "utm_medium" VARCHAR(100),
    "utm_campaign" VARCHAR(150),
    "engagement_points" INTEGER NOT NULL DEFAULT 5,
    "occurred_at" TIMESTAMPTZ NOT NULL,
    "idempotency_key" VARCHAR(128),
    "import_job_id" UUID,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lead_interactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lead_assignments" (
    "id" UUID NOT NULL,
    "lead_id" UUID NOT NULL,
    "salesperson_id" UUID NOT NULL,
    "assigned_by" UUID,
    "reason" VARCHAR(200),
    "assigned_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unassigned_at" TIMESTAMPTZ,

    CONSTRAINT "lead_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "deals" (
    "id" UUID NOT NULL,
    "lead_id" UUID NOT NULL,
    "owner_id" UUID NOT NULL,
    "deal_name" VARCHAR(200) NOT NULL,
    "service_offering" VARCHAR(120) NOT NULL,
    "stage" VARCHAR(30) NOT NULL,
    "pipeline_value" DECIMAL(14,2) NOT NULL,
    "won_value" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'INR',
    "expected_close_date" DATE,
    "closed_at" TIMESTAMPTZ,
    "loss_reason" VARCHAR(200),
    "external_crm_deal_id" VARCHAR(120),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "deals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_activities" (
    "id" UUID NOT NULL,
    "lead_id" UUID NOT NULL,
    "deal_id" UUID,
    "user_id" UUID NOT NULL,
    "activity_type" VARCHAR(40) NOT NULL,
    "outcome" VARCHAR(100),
    "notes" TEXT,
    "occurred_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sales_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attribution_runs" (
    "id" UUID NOT NULL,
    "model" VARCHAR(30) NOT NULL,
    "period_start" DATE NOT NULL,
    "period_end" DATE NOT NULL,
    "triggered_by" UUID,
    "total_won_revenue" DECIMAL(14,2) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "computed_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attribution_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attribution_results" (
    "id" UUID NOT NULL,
    "run_id" UUID NOT NULL,
    "deal_id" UUID NOT NULL,
    "lead_id" UUID NOT NULL,
    "interaction_id" UUID,
    "channel_id" UUID NOT NULL,
    "campaign_id" UUID,
    "credit_weight" DECIMAL(8,4) NOT NULL,
    "attributed_pipeline" DECIMAL(14,2) NOT NULL,
    "attributed_revenue" DECIMAL(14,2) NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attribution_results_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agents" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "api_key_prefix" VARCHAR(16) NOT NULL,
    "api_key_hash" TEXT NOT NULL,
    "rate_limit_per_min" INTEGER NOT NULL DEFAULT 60,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "revoked_at" TIMESTAMPTZ,
    "created_by" UUID NOT NULL,
    "last_used_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "agents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_permissions" (
    "id" UUID NOT NULL,
    "agent_id" UUID NOT NULL,
    "scope" VARCHAR(60) NOT NULL,
    "granted_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_audit_logs" (
    "id" UUID NOT NULL,
    "agent_id" UUID,
    "transport" VARCHAR(20) NOT NULL,
    "action" VARCHAR(120) NOT NULL,
    "request_summary" JSONB,
    "response_status" INTEGER NOT NULL,
    "was_authorized" BOOLEAN NOT NULL,
    "latency_ms" INTEGER,
    "ip_address" VARCHAR(45),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_connections" (
    "id" UUID NOT NULL,
    "provider" VARCHAR(30) NOT NULL,
    "display_name" VARCHAR(100) NOT NULL,
    "is_simulated" BOOLEAN NOT NULL DEFAULT true,
    "status" VARCHAR(30) NOT NULL DEFAULT 'CONNECTED',
    "config_metadata" JSONB,
    "last_sync_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "crm_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_sync_logs" (
    "id" UUID NOT NULL,
    "crm_connection_id" UUID NOT NULL,
    "lead_id" UUID,
    "deal_id" UUID,
    "direction" VARCHAR(20) NOT NULL,
    "entity_type" VARCHAR(30) NOT NULL,
    "status" VARCHAR(30) NOT NULL,
    "external_record_id" VARCHAR(120),
    "payload_snapshot" JSONB,
    "error_message" TEXT,
    "triggered_by_user_id" UUID,
    "triggered_by_agent_id" UUID,
    "synced_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_sync_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scoring_configurations" (
    "id" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT false,
    "weights" JSONB NOT NULL,
    "rationale" TEXT NOT NULL,
    "created_by" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scoring_configurations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "learning_records" (
    "id" UUID NOT NULL,
    "scoring_config_id" UUID,
    "analyzed_deals_count" INTEGER NOT NULL,
    "won_deals_count" INTEGER NOT NULL,
    "lost_deals_count" INTEGER NOT NULL,
    "findings" JSONB NOT NULL,
    "recommended_adjustments" JSONB NOT NULL,
    "applied" BOOLEAN NOT NULL DEFAULT false,
    "skill_markdown_path" VARCHAR(255) NOT NULL DEFAULT 'docs/skill.md',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "learning_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "idx_users_active" ON "users"("is_active");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE INDEX "idx_user_roles_user_id" ON "user_roles"("user_id");

-- CreateIndex
CREATE INDEX "idx_user_roles_role_id" ON "user_roles"("role_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_user_roles_user_role" ON "user_roles"("user_id", "role_id");

-- CreateIndex
CREATE UNIQUE INDEX "channels_code_key" ON "channels"("code");

-- CreateIndex
CREATE UNIQUE INDEX "campaigns_external_campaign_id_key" ON "campaigns"("external_campaign_id");

-- CreateIndex
CREATE INDEX "idx_campaigns_channel_id" ON "campaigns"("channel_id");

-- CreateIndex
CREATE INDEX "idx_campaigns_status" ON "campaigns"("status");

-- CreateIndex
CREATE INDEX "idx_campaigns_dates" ON "campaigns"("start_date", "end_date");

-- CreateIndex
CREATE INDEX "idx_campaign_spends_month" ON "campaign_spends"("spend_month");

-- CreateIndex
CREATE INDEX "idx_campaign_spends_campaign" ON "campaign_spends"("campaign_id");

-- CreateIndex
CREATE UNIQUE INDEX "uq_campaign_spend_month_type" ON "campaign_spends"("campaign_id", "spend_month", "spend_type");

-- CreateIndex
CREATE INDEX "idx_import_jobs_uploaded_by" ON "import_jobs"("uploaded_by");

-- CreateIndex
CREATE INDEX "idx_import_jobs_created_at" ON "import_jobs"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "uq_leads_email_normalized" ON "leads"("email_normalized");

-- CreateIndex
CREATE INDEX "idx_leads_phone_normalized" ON "leads"("phone_normalized");

-- CreateIndex
CREATE INDEX "idx_leads_channel_type" ON "leads"("channel_type");

-- CreateIndex
CREATE INDEX "idx_leads_industry" ON "leads"("industry");

-- CreateIndex
CREATE INDEX "idx_leads_funnel_status" ON "leads"("funnel_stage", "lead_status");

-- CreateIndex
CREATE INDEX "idx_leads_score" ON "leads"("lead_score");

-- CreateIndex
CREATE INDEX "idx_leads_assigned_rep" ON "leads"("assigned_salesperson_id");

-- CreateIndex
CREATE INDEX "idx_leads_orig_campaign" ON "leads"("original_campaign_id");

-- CreateIndex
CREATE UNIQUE INDEX "lead_interactions_idempotency_key_key" ON "lead_interactions"("idempotency_key");

-- CreateIndex
CREATE INDEX "idx_interactions_lead_occurred" ON "lead_interactions"("lead_id", "occurred_at");

-- CreateIndex
CREATE INDEX "idx_interactions_campaign" ON "lead_interactions"("campaign_id");

-- CreateIndex
CREATE INDEX "idx_interactions_channel" ON "lead_interactions"("channel_id");

-- CreateIndex
CREATE INDEX "idx_interactions_channel_type" ON "lead_interactions"("channel_type");

-- CreateIndex
CREATE INDEX "idx_assignments_lead" ON "lead_assignments"("lead_id");

-- CreateIndex
CREATE INDEX "idx_assignments_salesperson" ON "lead_assignments"("salesperson_id");

-- CreateIndex
CREATE INDEX "idx_deals_lead_id" ON "deals"("lead_id");

-- CreateIndex
CREATE INDEX "idx_deals_owner_id" ON "deals"("owner_id");

-- CreateIndex
CREATE INDEX "idx_deals_stage" ON "deals"("stage");

-- CreateIndex
CREATE INDEX "idx_deals_closed_at" ON "deals"("closed_at");

-- CreateIndex
CREATE INDEX "idx_sales_activities_lead" ON "sales_activities"("lead_id");

-- CreateIndex
CREATE INDEX "idx_sales_activities_deal" ON "sales_activities"("deal_id");

-- CreateIndex
CREATE INDEX "idx_sales_activities_user_type" ON "sales_activities"("user_id", "activity_type");

-- CreateIndex
CREATE INDEX "idx_attr_runs_model_period" ON "attribution_runs"("model", "period_start", "period_end");

-- CreateIndex
CREATE INDEX "idx_attr_results_run" ON "attribution_results"("run_id");

-- CreateIndex
CREATE INDEX "idx_attr_results_channel" ON "attribution_results"("channel_id");

-- CreateIndex
CREATE INDEX "idx_attr_results_campaign" ON "attribution_results"("campaign_id");

-- CreateIndex
CREATE INDEX "idx_attr_results_deal" ON "attribution_results"("deal_id");

-- CreateIndex
CREATE UNIQUE INDEX "agents_name_key" ON "agents"("name");

-- CreateIndex
CREATE UNIQUE INDEX "agents_api_key_hash_key" ON "agents"("api_key_hash");

-- CreateIndex
CREATE UNIQUE INDEX "uq_agent_scope" ON "agent_permissions"("agent_id", "scope");

-- CreateIndex
CREATE INDEX "idx_agent_audit_agent_time" ON "agent_audit_logs"("agent_id", "created_at");

-- CreateIndex
CREATE INDEX "idx_agent_audit_auth" ON "agent_audit_logs"("was_authorized");

-- CreateIndex
CREATE UNIQUE INDEX "crm_connections_provider_key" ON "crm_connections"("provider");

-- CreateIndex
CREATE INDEX "idx_crm_sync_lead" ON "crm_sync_logs"("lead_id");

-- CreateIndex
CREATE INDEX "idx_crm_sync_conn_time" ON "crm_sync_logs"("crm_connection_id", "synced_at");

-- CreateIndex
CREATE UNIQUE INDEX "scoring_configurations_version_key" ON "scoring_configurations"("version");

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_channel_id_fkey" FOREIGN KEY ("channel_id") REFERENCES "channels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_spends" ADD CONSTRAINT "campaign_spends_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_spends" ADD CONSTRAINT "campaign_spends_import_job_id_fkey" FOREIGN KEY ("import_job_id") REFERENCES "import_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_jobs" ADD CONSTRAINT "import_jobs_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leads" ADD CONSTRAINT "leads_original_channel_id_fkey" FOREIGN KEY ("original_channel_id") REFERENCES "channels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leads" ADD CONSTRAINT "leads_original_campaign_id_fkey" FOREIGN KEY ("original_campaign_id") REFERENCES "campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leads" ADD CONSTRAINT "leads_assigned_salesperson_id_fkey" FOREIGN KEY ("assigned_salesperson_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead_interactions" ADD CONSTRAINT "lead_interactions_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead_interactions" ADD CONSTRAINT "lead_interactions_channel_id_fkey" FOREIGN KEY ("channel_id") REFERENCES "channels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead_interactions" ADD CONSTRAINT "lead_interactions_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead_interactions" ADD CONSTRAINT "lead_interactions_import_job_id_fkey" FOREIGN KEY ("import_job_id") REFERENCES "import_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead_assignments" ADD CONSTRAINT "lead_assignments_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead_assignments" ADD CONSTRAINT "lead_assignments_salesperson_id_fkey" FOREIGN KEY ("salesperson_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lead_assignments" ADD CONSTRAINT "lead_assignments_assigned_by_fkey" FOREIGN KEY ("assigned_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deals" ADD CONSTRAINT "deals_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deals" ADD CONSTRAINT "deals_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_activities" ADD CONSTRAINT "sales_activities_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_activities" ADD CONSTRAINT "sales_activities_deal_id_fkey" FOREIGN KEY ("deal_id") REFERENCES "deals"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_activities" ADD CONSTRAINT "sales_activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attribution_runs" ADD CONSTRAINT "attribution_runs_triggered_by_fkey" FOREIGN KEY ("triggered_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attribution_results" ADD CONSTRAINT "attribution_results_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "attribution_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attribution_results" ADD CONSTRAINT "attribution_results_deal_id_fkey" FOREIGN KEY ("deal_id") REFERENCES "deals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attribution_results" ADD CONSTRAINT "attribution_results_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attribution_results" ADD CONSTRAINT "attribution_results_interaction_id_fkey" FOREIGN KEY ("interaction_id") REFERENCES "lead_interactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attribution_results" ADD CONSTRAINT "attribution_results_channel_id_fkey" FOREIGN KEY ("channel_id") REFERENCES "channels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attribution_results" ADD CONSTRAINT "attribution_results_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agents" ADD CONSTRAINT "agents_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_permissions" ADD CONSTRAINT "agent_permissions_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_audit_logs" ADD CONSTRAINT "agent_audit_logs_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "agents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_sync_logs" ADD CONSTRAINT "crm_sync_logs_crm_connection_id_fkey" FOREIGN KEY ("crm_connection_id") REFERENCES "crm_connections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_sync_logs" ADD CONSTRAINT "crm_sync_logs_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_sync_logs" ADD CONSTRAINT "crm_sync_logs_deal_id_fkey" FOREIGN KEY ("deal_id") REFERENCES "deals"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_sync_logs" ADD CONSTRAINT "crm_sync_logs_triggered_by_user_id_fkey" FOREIGN KEY ("triggered_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_sync_logs" ADD CONSTRAINT "crm_sync_logs_triggered_by_agent_id_fkey" FOREIGN KEY ("triggered_by_agent_id") REFERENCES "agents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scoring_configurations" ADD CONSTRAINT "scoring_configurations_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "learning_records" ADD CONSTRAINT "learning_records_scoring_config_id_fkey" FOREIGN KEY ("scoring_config_id") REFERENCES "scoring_configurations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
