-- 007_episode_extra.sql — Episodes tablosuna ek sütunlar (PostgreSQL / Supabase)

ALTER TABLE episodes
  ADD COLUMN IF NOT EXISTS video_id VARCHAR(64) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS thumbnail VARCHAR(512) DEFAULT NULL;