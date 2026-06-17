import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();
  
  let dbStatus = 'disconnected';
  let dbResponseTime = 0;
  
  try {
    const startTime = Date.now();
    const pool = getPool();
    await pool.query('SELECT 1');
    dbResponseTime = Date.now() - startTime;
    dbStatus = 'connected';
  } catch (error) {
    console.error('Database status error:', error);
    dbStatus = 'error';
  }
  
  return NextResponse.json({
    status: 'operational',
    timestamp: new Date().toISOString(),
    services: {
      api: {
        status: 'operational',
        uptime: Math.floor(uptime),
        version: process.version,
      },
      database: {
        status: dbStatus,
        responseTimeMs: dbResponseTime,
      }
    },
    system: {
      memory: {
        heapUsedMb: Math.round((memoryUsage.heapUsed / 1024 / 1024) * 100) / 100,
        heapTotalMb: Math.round((memoryUsage.heapTotal / 1024 / 1024) * 100) / 100,
        rssMb: Math.round((memoryUsage.rss / 1024 / 1024) * 100) / 100,
      },
      platform: process.platform,
    }
  });
}
