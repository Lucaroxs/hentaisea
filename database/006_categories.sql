-- 006_categories.sql — Kategori sistemi (PostgreSQL / Supabase)

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anime_categories (
  id SERIAL PRIMARY KEY,
  anime_id VARCHAR(64) NOT NULL,
  category_id INT NOT NULL,
  badge VARCHAR(32) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (anime_id, category_id),
  CONSTRAINT anime_categories_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id)
    ON DELETE CASCADE,
  CONSTRAINT anime_categories_category_fk
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE CASCADE
);

INSERT INTO categories (name, slug, sort_order) VALUES
  ('En Son Çıkan Animeler', 'en-son-cikan-animeler', 1),
  ('Popüler Animeler', 'populer-animeler', 2),
  ('Yakında Gelecekler', 'yakinda-gelecekler', 3)
ON CONFLICT DO NOTHING;