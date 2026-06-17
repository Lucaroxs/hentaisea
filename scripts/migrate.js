const mysql = require('mysql2/promise');
const fs = require('fs');

const env = {};
fs.readFileSync('.env.local', 'utf8').split('\n').forEach(line => {
  const idx = line.indexOf('=');
  if (idx > 0) {
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim();
    env[k] = v;
  }
});

(async () => {
  const conn = await mysql.createConnection({
    host: env.MYSQL_HOST || 'localhost',
    port: parseInt(env.MYSQL_PORT || '3306'),
    user: env.MYSQL_USER || 'root',
    password: env.MYSQL_PASSWORD || '',
    database: env.MYSQL_DATABASE || 'hentaisea',
    charset: 'utf8mb4',
  });
  
  // First: expand enum to include both old and new values
  try {
    await conn.query("ALTER TABLE users MODIFY COLUMN role ENUM('user','member','uploader','admin') NOT NULL DEFAULT 'member'");
    console.log('Enum expanded');
  } catch(e) { console.log('Enum expand:', e.message); }
  
  // Update old 'user' roles to 'member'
  const [r0] = await conn.query("UPDATE users SET role='member' WHERE role='user'");
  console.log('user->member:', r0.affectedRows, 'rows');
  
  // Now remove 'user' from enum
  try {
    await conn.query("ALTER TABLE users MODIFY COLUMN role ENUM('member','uploader','admin') NOT NULL DEFAULT 'member'");
    console.log('Role enum finalized');
  } catch(e) { console.log('Enum finalize:', e.message); }

  
  // Set Lucarox as admin
  const [r1] = await conn.query("UPDATE users SET role='admin' WHERE username='Lucarox' OR id=1");
  console.log('Admin set:', r1.affectedRows, 'rows');
  
  // Show users
  const [rows] = await conn.query('SELECT id, username, role, is_active FROM users');
  console.log('Users:', JSON.stringify(rows, null, 2));
  
  // Create seasons and episodes tables if not exist
  await conn.query(`CREATE TABLE IF NOT EXISTS seasons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    anime_id VARCHAR(64) NOT NULL,
    season_number INT NOT NULL DEFAULT 1,
    title VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_anime_season (anime_id, season_number),
    CONSTRAINT seasons_anime_fk FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  console.log('seasons table ok');
  
  await conn.query(`CREATE TABLE IF NOT EXISTS episodes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    anime_id VARCHAR(64) NOT NULL,
    season_id INT DEFAULT NULL,
    episode_number INT NOT NULL DEFAULT 1,
    title VARCHAR(255) DEFAULT NULL,
    video_url VARCHAR(1024) NOT NULL,
    delete_token VARCHAR(512) DEFAULT NULL,
    duration INT DEFAULT NULL,
    uploaded_by INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT episodes_anime_fk FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
    CONSTRAINT episodes_season_fk FOREIGN KEY (season_id) REFERENCES seasons(id) ON DELETE SET NULL,
    CONSTRAINT episodes_uploader_fk FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  console.log('episodes table ok');
  
  // Add columns to animes if missing
  try {
    await conn.query("ALTER TABLE animes ADD COLUMN IF NOT EXISTS genres VARCHAR(255) DEFAULT NULL");
    await conn.query("ALTER TABLE animes ADD COLUMN IF NOT EXISTS status ENUM('ongoing','completed','upcoming') NOT NULL DEFAULT 'ongoing'");
    await conn.query("ALTER TABLE animes ADD COLUMN IF NOT EXISTS created_by INT DEFAULT NULL");
    console.log('animes columns ok');
  } catch(e) { console.log('animes columns:', e.message); }

  // Create categories table
  await conn.query(`CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  console.log('categories table ok');

  // Create anime_categories mapping table
  await conn.query(`CREATE TABLE IF NOT EXISTS anime_categories (
    anime_id VARCHAR(64) NOT NULL,
    category_id INT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    badge VARCHAR(32) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (anime_id, category_id),
    CONSTRAINT fk_ac_anime FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
    CONSTRAINT fk_ac_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  console.log('anime_categories table ok');

  // Seed default categories if empty
  const [cats] = await conn.query('SELECT COUNT(*) AS count FROM categories');
  if (cats[0].count === 0) {
    await conn.query(`INSERT INTO categories (name, slug, sort_order) VALUES
      ('Yeni Çıkanlar', 'yeni-cikanlar', 1),
      ('Günün Trendleri', 'gunun-trendleri', 2),
      ('Önerilenler', 'onerilenler', 3)
    `);
    console.log('Seeded default categories');
  }

  await conn.end();
  console.log('DONE');
})().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
