-- 003_migrate.sql (PostgreSQL / Supabase)

DROP TABLE IF EXISTS continue_watching;

DELETE FROM banner_slides WHERE sort_order > 2;