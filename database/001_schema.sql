-- 001_schema.sql — Ana tablolar (PostgreSQL / Supabase)

CREATE TABLE IF NOT EXISTS animes (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  image_url VARCHAR(512) NOT NULL,
  backdrop_url VARCHAR(512),
  score DECIMAL(3,1) NOT NULL DEFAULT 8.5,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS banner_slides (
  id SERIAL PRIMARY KEY,
  anime_id VARCHAR(64),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image_url VARCHAR(512) NOT NULL,
  backdrop_url VARCHAR(512) NOT NULL,
  watch_url VARCHAR(512) NOT NULL DEFAULT '/',
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT banner_slides_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id)
    ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(32) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(512) DEFAULT NULL,
  avatar_preset VARCHAR(32) NOT NULL DEFAULT 'avatar-1',
  banner_preset VARCHAR(32) NOT NULL DEFAULT 'banner-1',
  bio VARCHAR(280) DEFAULT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin','member','uploader')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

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

CREATE TABLE IF NOT EXISTS watch_history (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  anime_id VARCHAR(64) NOT NULL,
  episode INT NOT NULL DEFAULT 1,
  watched_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, anime_id),
  CONSTRAINT watch_history_user_fk
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT watch_history_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id)
    ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS new_releases (
  id SERIAL PRIMARY KEY,
  anime_id VARCHAR(64) NOT NULL,
  badge VARCHAR(32) NOT NULL DEFAULT 'Yeni',
  sort_order INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT new_releases_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id)
    ON DELETE CASCADE
);