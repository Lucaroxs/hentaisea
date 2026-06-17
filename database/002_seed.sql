-- 002_seed.sql — Başlangıç verisi (PostgreSQL / Supabase)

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
   '/watch/local-1', 1, TRUE),
  ('local-2', 'Solo Leveling',
   'Sung Jinwoo, en zayıf avcıyken gizemli bir sistemle sınırlarını aşar ve her savaşta daha tehlikeli bir güce dönüşür.',
   '/hentaiimages/2.webp', 'https://image.tmdb.org/t/p/original/A6tMQAo6t6eRFCPhsrShmxZLqFB.jpg',
   '/watch/local-2', 2, TRUE)
ON CONFLICT DO NOTHING;