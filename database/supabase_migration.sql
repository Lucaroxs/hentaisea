-- Supabase / PostgreSQL migration
-- Run this in Supabase SQL Editor (dashboard -> SQL Editor -> New query)

-- ── Extensions ────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Enum types ────────────────────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('member', 'uploader', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE anime_status AS ENUM ('ongoing', 'completed', 'upcoming');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ── Tables ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS animes (
  id          VARCHAR(64) PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  image_url   VARCHAR(512) NOT NULL,
  backdrop_url VARCHAR(512),
  score       DECIMAL(3,1) NOT NULL DEFAULT 8.5,
  description TEXT,
  genres      VARCHAR(255) DEFAULT NULL,
  status      anime_status NOT NULL DEFAULT 'ongoing',
  created_by  INTEGER DEFAULT NULL,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(32) NOT NULL UNIQUE,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  avatar_url    VARCHAR(512) DEFAULT NULL,
  avatar_preset VARCHAR(512) NOT NULL DEFAULT 'avatar-1',
  banner_preset VARCHAR(512) NOT NULL DEFAULT 'banner-1',
  bio           VARCHAR(280) DEFAULT NULL,
  role          user_role NOT NULL DEFAULT 'member',
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger: auto-update updated_at on users
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_updated_at ON users;
CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'animes_created_by_fk'
  ) THEN
    ALTER TABLE animes
      ADD CONSTRAINT animes_created_by_fk
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS banner_slides (
  id           SERIAL PRIMARY KEY,
  anime_id     VARCHAR(64),
  title        VARCHAR(255) NOT NULL,
  description  TEXT,
  image_url    VARCHAR(512) NOT NULL,
  backdrop_url VARCHAR(512) NOT NULL,
  watch_url    VARCHAR(512) NOT NULL DEFAULT '/',
  sort_order   INTEGER NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT banner_slides_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id              INTEGER PRIMARY KEY,
  email_notifications  BOOLEAN NOT NULL DEFAULT true,
  autoplay_next        BOOLEAN NOT NULL DEFAULT true,
  private_profile      BOOLEAN NOT NULL DEFAULT false,
  updated_at           TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT user_settings_user_fk
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS watch_history (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL,
  anime_id   VARCHAR(64) NOT NULL,
  episode    INTEGER NOT NULL DEFAULT 1,
  watched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id, anime_id),
  CONSTRAINT watch_history_user_fk
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT watch_history_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS new_releases (
  id         SERIAL PRIMARY KEY,
  anime_id   VARCHAR(64) NOT NULL,
  badge      VARCHAR(32) NOT NULL DEFAULT 'Yeni',
  sort_order INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT new_releases_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS seasons (
  id            SERIAL PRIMARY KEY,
  anime_id      VARCHAR(64) NOT NULL,
  season_number INTEGER NOT NULL DEFAULT 1,
  title         VARCHAR(255) DEFAULT NULL,
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (anime_id, season_number),
  CONSTRAINT seasons_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS episodes (
  id             SERIAL PRIMARY KEY,
  anime_id       VARCHAR(64) NOT NULL,
  season_id      INTEGER DEFAULT NULL,
  episode_number INTEGER NOT NULL DEFAULT 1,
  title          VARCHAR(255) DEFAULT NULL,
  video_url      VARCHAR(1024) NOT NULL,
  delete_token   VARCHAR(512) DEFAULT NULL,
  video_id       VARCHAR(64) DEFAULT NULL,
  thumbnail      VARCHAR(512) DEFAULT NULL,
  duration       INTEGER DEFAULT NULL,
  uploaded_by    INTEGER DEFAULT NULL,
  created_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT episodes_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  CONSTRAINT episodes_season_fk
    FOREIGN KEY (season_id) REFERENCES seasons(id) ON DELETE SET NULL,
  CONSTRAINT episodes_uploader_fk
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  slug       VARCHAR(100) NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anime_categories (
  id          SERIAL PRIMARY KEY,
  anime_id    VARCHAR(64) NOT NULL,
  category_id INTEGER NOT NULL,
  badge       VARCHAR(32) DEFAULT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (anime_id, category_id),
  CONSTRAINT anime_categories_anime_fk
    FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  CONSTRAINT anime_categories_category_fk
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comments (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL,
  anime_id   VARCHAR(64) NOT NULL,
  content    TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT comments_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT comments_anime_fk FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

-- ── Seed data ─────────────────────────────────────────────────────────────────

INSERT INTO animes (id, title, image_url, backdrop_url, score, description) VALUES
  ('local-1',  'Jujutsu Kaisen',   '/hentaiimages/1.webp',  'https://image.tmdb.org/t/p/original/gmECX1DvFgdUPjtio2zaL8BPYPu.jpg', 9.2, 'Yuji Itadori, lanetli bir gücü kontrol etmeye çalışır.'),
  ('local-2',  'Solo Leveling',    '/hentaiimages/2.webp',  'https://image.tmdb.org/t/p/original/A6tMQAo6t6eRFCPhsrShmxZLqFB.jpg', 9.1, 'Zayıf bir avcı, gizemli bir sistemle güçlenmeye başlar.'),
  ('local-3',  'Demon Slayer',     '/hentaiimages/3.webp',  NULL, 9.0, 'Tanjiro, kız kardeşini kurtarmak için iblis avcısı olur.'),
  ('local-4',  'Chainsaw Man',     '/hentaiimages/4.webp',  NULL, 8.9, 'Denji, şeytani güçlerle dolu acımasız bir dünyaya girer.'),
  ('local-5',  'Blue Lock',        '/hentaiimages/5.webp',  NULL, 8.8, 'Japon futbolunun en bencil forveti aranır.'),
  ('local-6',  'Kaiju No. 8',      '/hentaiimages/6.webp',  NULL, 8.7, 'Kafka Hibino, kaiju tehdidine karşı savaşır.'),
  ('local-7',  'Frieren',          '/hentaiimages/7.webp',  NULL, 9.2, 'Bir elf büyücü, kahramanlık sonrası hayatı keşfeder.'),
  ('local-8',  'One Piece',        '/hentaiimages/8.webp',  NULL, 9.1, 'Luffy ve tayfası büyük hazineye doğru yelken açar.'),
  ('local-9',  'Wind Breaker',     '/hentaiimages/9.webp',  NULL, 9.0, 'Sakura, kavganın saygı kazandırdığı bir okula gelir.'),
  ('local-10', 'Mashle',           '/hentaiimages/10.webp', NULL, 8.9, 'Büyüsüz Mash, kas gücüyle büyü dünyasına kafa tutar.'),
  ('local-11', 'Hell Paradise',    '/hentaiimages/11.webp', NULL, 8.8, 'Ölüm mahkumları, ölümsüzlük iksirinin peşine düşer.'),
  ('local-12', 'Spy x Family',     '/hentaiimages/12.webp', NULL, 8.7, 'Bir casus, görev için sahte bir aile kurar.'),
  ('local-13', 'Attack on Titan',  '/hentaiimages/13.webp', NULL, 9.2, 'İnsanlık devlerin gölgesinde hayatta kalmaya çalışır.'),
  ('local-14', 'My Hero Academia', '/hentaiimages/14.webp', NULL, 9.1, 'Deku, kahraman olmak için eğitim alır.'),
  ('local-15', 'Black Clover',     '/hentaiimages/15.webp', NULL, 9.0, 'Asta, büyüsüz olmasına rağmen büyücü kralı hedefler.'),
  ('local-16', 'Dr. Stone',        '/hentaiimages/16.webp', NULL, 8.9, 'Senku, bilimi kullanarak taşlaşmış dünyayı yeniden kurar.'),
  ('local-17', 'Tokyo Revengers',  '/hentaiimages/17.webp', NULL, 8.8, 'Takemichi, geçmişe dönerek trajedileri değiştirmeye çalışır.'),
  ('local-18', 'Haikyuu',          '/hentaiimages/18.webp', NULL, 8.7, 'Hinata, voleybolda zirveye çıkmak ister.'),
  ('local-19', 'Mob Psycho 100',   '/hentaiimages/19.webp', NULL, 9.2, 'Mob, psişik güçleri ve duygularıyla yüzleşir.'),
  ('local-20', 'Vinland Saga',     '/hentaiimages/20.webp', NULL, 9.1, 'Thorfinn, savaş ve intikamın ortasında büyür.')
ON CONFLICT (id) DO UPDATE SET
  title        = EXCLUDED.title,
  image_url    = EXCLUDED.image_url,
  backdrop_url = EXCLUDED.backdrop_url,
  score        = EXCLUDED.score,
  description  = EXCLUDED.description;

INSERT INTO banner_slides (anime_id, title, description, image_url, backdrop_url, watch_url, sort_order, is_active) VALUES
  ('local-1', 'Jujutsu Kaisen',
   'Yuji Itadori, arkadaşlarını kurtarmak için lanetli bir nesneyi yutar ve efsanevi lanet kralı Ryomen Sukuna ile aynı bedeni paylaşmak zorunda kalır.',
   '/hentaiimages/1.webp', 'https://image.tmdb.org/t/p/original/gmECX1DvFgdUPjtio2zaL8BPYPu.jpg',
   '/watch/local-1', 1, true),
  ('local-2', 'Solo Leveling',
   'Sung Jinwoo, en zayıf avcıyken gizemli bir sistemle sınırlarını aşar ve her savaşta daha tehlikeli bir güce dönüşür.',
   '/hentaiimages/2.webp', 'https://image.tmdb.org/t/p/original/A6tMQAo6t6eRFCPhsrShmxZLqFB.jpg',
   '/watch/local-2', 2, true)
ON CONFLICT DO NOTHING;

INSERT INTO categories (name, slug, sort_order) VALUES
  ('En Son Çıkan Animeler', 'en-son-cikan-animeler', 1),
  ('Popüler Animeler', 'populer-animeler', 2),
  ('Yakında Gelecekler', 'yakinda-gelecekler', 3)
ON CONFLICT (slug) DO NOTHING;