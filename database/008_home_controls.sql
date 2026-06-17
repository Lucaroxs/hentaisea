-- 008_home_controls.sql — Homepage banner/category controls (PostgreSQL / Supabase)

DELETE FROM anime_categories
WHERE category_id IN (
  SELECT id FROM categories
  WHERE slug IN ('yeni-cikanlar', 'en-son-cikan-animeler')
);

DELETE FROM new_releases;