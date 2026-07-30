CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'viewer')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  totp_secret text,
  login_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);

CREATE TABLE IF NOT EXISTS auth_challenges (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS password_resets (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ads_daily (
  metric_date date NOT NULL,
  campaign_id text NOT NULL,
  campaign text NOT NULL,
  ad_group_id text NOT NULL,
  ad_group text NOT NULL,
  variant text NOT NULL CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus')),
  device text NOT NULL,
  source text NOT NULL,
  impressions bigint NOT NULL DEFAULT 0,
  clicks bigint NOT NULL DEFAULT 0,
  cost_original numeric(16, 4) NOT NULL DEFAULT 0,
  original_currency char(3) NOT NULL DEFAULT 'EUR',
  cost_eur numeric(16, 4) NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (metric_date, campaign_id, ad_group_id, device)
);

CREATE TABLE IF NOT EXISTS analytics_daily (
  metric_date date NOT NULL,
  source text NOT NULL,
  medium text NOT NULL,
  campaign text NOT NULL,
  device text NOT NULL,
  landing_path text NOT NULL,
  variant text NOT NULL CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus')),
  sessions bigint NOT NULL DEFAULT 0,
  engaged_sessions bigint NOT NULL DEFAULT 0,
  outbound_registers bigint NOT NULL DEFAULT 0,
  sign_up_starts bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (metric_date, source, medium, campaign, device, landing_path, variant)
);

CREATE TABLE IF NOT EXISTS ads_search_terms_daily (
  metric_date date NOT NULL,
  campaign_id text NOT NULL,
  campaign text NOT NULL,
  ad_group_id text NOT NULL,
  ad_group text NOT NULL,
  search_term text NOT NULL,
  variant text NOT NULL CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus')),
  device text NOT NULL,
  source text NOT NULL,
  impressions bigint NOT NULL DEFAULT 0,
  clicks bigint NOT NULL DEFAULT 0,
  cost_original numeric(16, 4) NOT NULL DEFAULT 0,
  original_currency char(3) NOT NULL DEFAULT 'EUR',
  cost_eur numeric(16, 4) NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (metric_date, campaign_id, ad_group_id, device, search_term)
);

CREATE TABLE IF NOT EXISTS sales_daily (
  metric_date date NOT NULL,
  source text NOT NULL,
  medium text NOT NULL,
  campaign text NOT NULL,
  device text NOT NULL DEFAULT 'unknown',
  variant text NOT NULL CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus')),
  registrations bigint NOT NULL DEFAULT 0,
  checkouts bigint NOT NULL DEFAULT 0,
  purchases bigint NOT NULL DEFAULT 0,
  refunds bigint NOT NULL DEFAULT 0,
  gross_revenue_original numeric(16, 4) NOT NULL DEFAULT 0,
  refund_revenue_original numeric(16, 4) NOT NULL DEFAULT 0,
  original_currency char(3) NOT NULL DEFAULT 'EUR',
  gross_revenue_eur numeric(16, 4) NOT NULL DEFAULT 0,
  refund_revenue_eur numeric(16, 4) NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (metric_date, source, medium, campaign, device, variant)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id uuid PRIMARY KEY,
  imported_by uuid NOT NULL REFERENCES users(id),
  imported_at timestamptz NOT NULL,
  row_count integer NOT NULL,
  duplicates integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'completed'
);

CREATE TABLE IF NOT EXISTS sales_transactions (
  transaction_id text PRIMARY KEY,
  batch_id uuid NOT NULL REFERENCES import_batches(id) ON DELETE RESTRICT,
  metric_date date NOT NULL,
  variant text NOT NULL,
  source text NOT NULL,
  medium text NOT NULL,
  campaign text NOT NULL,
  registrations integer NOT NULL DEFAULT 0,
  checkouts integer NOT NULL DEFAULT 0,
  purchases integer NOT NULL DEFAULT 0,
  refunds integer NOT NULL DEFAULT 0,
  gross_revenue_original numeric(16, 4) NOT NULL DEFAULT 0,
  refund_revenue_original numeric(16, 4) NOT NULL DEFAULT 0,
  original_currency char(3) NOT NULL,
  gross_revenue_eur numeric(16, 4) NOT NULL DEFAULT 0,
  refund_revenue_eur numeric(16, 4) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sync_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requested_by text NOT NULL,
  mode text NOT NULL,
  target_date date,
  status text NOT NULL,
  sources jsonb NOT NULL DEFAULT '{}'::jsonb,
  started_at timestamptz NOT NULL,
  duration_ms integer NOT NULL DEFAULT 0,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS alert_rules (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  stale_hours numeric NOT NULL DEFAULT 36,
  clicks_without_outbound integer NOT NULL DEFAULT 25,
  budget_multiplier numeric NOT NULL DEFAULT 1.2,
  daily_budget numeric NOT NULL DEFAULT 60,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO alert_rules (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE ads_daily DROP CONSTRAINT IF EXISTS ads_daily_variant_check;
ALTER TABLE ads_daily ADD CONSTRAINT ads_daily_variant_check CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus'));
ALTER TABLE analytics_daily DROP CONSTRAINT IF EXISTS analytics_daily_variant_check;
ALTER TABLE analytics_daily ADD CONSTRAINT analytics_daily_variant_check CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus'));
ALTER TABLE ads_search_terms_daily DROP CONSTRAINT IF EXISTS ads_search_terms_daily_variant_check;
ALTER TABLE ads_search_terms_daily ADD CONSTRAINT ads_search_terms_daily_variant_check CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus'));
ALTER TABLE sales_daily DROP CONSTRAINT IF EXISTS sales_daily_variant_check;
ALTER TABLE sales_daily ADD CONSTRAINT sales_daily_variant_check CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus'));
ALTER TABLE sales_transactions DROP CONSTRAINT IF EXISTS sales_transactions_variant_check;
ALTER TABLE sales_transactions ADD CONSTRAINT sales_transactions_variant_check CHECK (variant IN ('educatie', 'profissional', 'liberdade', 'bonus'));

CREATE INDEX IF NOT EXISTS ads_daily_date_idx ON ads_daily(metric_date);
CREATE INDEX IF NOT EXISTS ads_search_terms_daily_date_idx ON ads_search_terms_daily(metric_date);
CREATE INDEX IF NOT EXISTS analytics_daily_date_idx ON analytics_daily(metric_date);
CREATE INDEX IF NOT EXISTS sales_daily_date_idx ON sales_daily(metric_date);
CREATE INDEX IF NOT EXISTS sync_runs_started_at_idx ON sync_runs(started_at DESC);
