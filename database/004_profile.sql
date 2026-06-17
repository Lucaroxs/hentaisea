-- 004_profile.sql (PostgreSQL / Supabase)

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS avatar_preset VARCHAR(512) NOT NULL DEFAULT 'avatar-1',
  ADD COLUMN IF NOT EXISTS banner_preset VARCHAR(512) NOT NULL DEFAULT 'banner-1',
  ADD COLUMN IF NOT EXISTS bio VARCHAR(280) DEFAULT NULL;

CREATE TABLE IF NOT EXISTS user_settings (
  user_id INT PRIMARY KEY,
  email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  autoplay_next BOOLEAN NOT NULL DEFAULT TRUE,
  private_profile BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT user_settings_user_fk
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);