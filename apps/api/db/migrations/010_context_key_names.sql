-- A readable name for each context key, like goals have (e.g. "Device type" for device).
-- Nullable: keys created before this migration have none.
ALTER TABLE context_keys ADD COLUMN name text;