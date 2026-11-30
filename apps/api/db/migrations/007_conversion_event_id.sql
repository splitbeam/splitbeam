-- Idempotency: each conversion carries a unique ID from the SDK,
-- so a retried batch can't store the same event twice.
-- Scoped per environment: staging and production never block each other.
ALTER TABLE conversions ADD COLUMN event_id uuid NOT NULL;
ALTER TABLE conversions ADD UNIQUE (environment_id, event_id);
