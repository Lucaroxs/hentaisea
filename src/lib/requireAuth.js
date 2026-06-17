import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { queryOne } from '@/lib/db';

export async function requireAuth() {
  const session = await getSession();
  if (!session?.id) redirect('/login');
  return session;
}

/**
 * Sadece belirtilen rollere izin verir.
 * @param {...string} allowed - 'member' | 'uploader' | 'admin'
 */
export async function requireRole(...allowed) {
  const session = await requireAuth();
  
  // Database check for up-to-date role and activity status
  const user = await queryOne('SELECT role, is_active FROM users WHERE id = $1', [Number(session.id)]);
  if (!user || !user.is_active) {
    redirect('/login');
  }

  const role = user.role || 'member';
  // admin can access everything
  if (role === 'admin') {
    session.role = role;
    return session;
  }
  
  if (!allowed.includes(role)) {
    redirect('/');
  }

  session.role = role;
  return session;
}

