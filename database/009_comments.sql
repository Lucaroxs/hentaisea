-- 009_comments.sql — Yorum sistemi (PostgreSQL / Supabase)

CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  anime_id VARCHAR(64) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT comments_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT comments_anime_fk FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);