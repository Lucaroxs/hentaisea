import pg from 'pg';

const { Pool } = pg;

let pool = null;

export function getPool() {
  if (pool) return pool;

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

  return pool;
}

export async function queryOne(sql, params = []) {
  const { rows } = await getPool().query(sql, params);
  return rows[0] ?? null;
}

export async function queryAll(sql, params = []) {
  const { rows } = await getPool().query(sql, params);
  return rows;
}

export async function execute(sql, params = []) {
  const result = await getPool().query(sql, params);
  return result;
}