-- 005_roles.sql — Role sistemi + Episodes + Seasons (PostgreSQL / Supabase)

-- 1) users.role CHECK güncelle
ALTER TABLE users
  DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE users
  ADD CONSTRAINT users_role_check
    CHECK (role IN ('member','uploader','admin'));

ALTER TABLE users
  ALTER COLUMN role SET DEFAULT 'member';

UPDATE users SET role = 'member' WHERE role = 'user';

-- 2) animes tablosuna yeni sütunlar
ALTER TABLE animes
  ADD COLUMN IF NOT EXISTS genres VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'ongoing'
    CHECK (status IN ('ongoing','completed','upcoming')),
  ADD COLUMN IF NOT EXISTS created_by INT DEFAULT NULL;

ALTER TABLE animes
  DROP CONSTRAINT IF EXISTS animes_created_by_fk;

ALTER TABLE animes
  ADD CONSTRAINT animes_created_by_fk
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE SET NULL;

-- 3) Seasons tablosu
CREATE TABLE IF NOT EXISTS seasons (
  id SERIAL PRIMARY KEY,
  anime_id VARCHAR(64) NOT NULL,
  season_number INT NOT NULL DEFAULT 1,
  title VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (anime_id, season_number),
  CONSTRAINT seasons_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id)
    ON DELETE CASCADE
);

-- 4) Episodes tablosu
CREATE TABLE IF NOT EXISTS episodes (
  id SERIAL PRIMARY KEY,
  anime_id VARCHAR(64) NOT NULL,
  season_id INT DEFAULT NULL,
  episode_number INT NOT NULL DEFAULT 1,
  title VARCHAR(255) DEFAULT NULL,
  video_url VARCHAR(1024) NOT NULL,
  delete_token VARCHAR(512) DEFAULT NULL,
  duration INT DEFAULT NULL,
  uploaded_by INT DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT episodes_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id)
    ON DELETE CASCADE,
  CONSTRAINT episodes_season_fk
    FOREIGN KEY (season_id) REFERENCES seasons(id)
    ON DELETE SET NULL,
  CONSTRAINT episodes_uploader_fk
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
    ON DELETE SET NULL
);