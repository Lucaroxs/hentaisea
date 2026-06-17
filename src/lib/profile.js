import { queryOne, queryAll, execute } from '@/lib/db';
import {
  getAvatarUrl,
  getBannerBackground,
  getDefaultAvatarId,
  getDefaultBannerId,
  isValidAvatarId,
  isValidBannerId,
} from '@/config/profilePresets';

function mapUserRow(row) {
  const avatarPreset = row.avatar_preset || getDefaultAvatarId();
  const bannerPreset = row.banner_preset || getDefaultBannerId();
  const bannerBg = getBannerBackground(bannerPreset);
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    bio: row.bio || '',
    avatarPreset,
    bannerPreset,
    avatarUrl: getAvatarUrl(avatarPreset),
    bannerImage: bannerBg.image,
    bannerGradient: bannerBg.gradient,
    createdAt: row.created_at,
  };
}

export async function getUserProfile(userId) {
  const row = await queryOne(
    `SELECT id, username, email, role, bio, avatar_preset, banner_preset, created_at
     FROM users WHERE id = $1 AND is_active = TRUE`,
    [Number(userId)]
  );
  if (!row) return null;

  const stats = await queryOne(
    `SELECT COUNT(*) AS watched_count FROM watch_history WHERE user_id = $1`,
    [Number(userId)]
  );

  return {
    ...mapUserRow(row),
    stats: {
      watchedCount: Number(stats?.watched_count || 0),
    },
  };
}

export async function updateUserProfile(userId, { avatarPreset, bannerPreset, bio }) {
  const updates = [];
  const params = [];
  let pIdx = 1;

  if (avatarPreset !== undefined) {
    if (!isValidAvatarId(avatarPreset)) throw new Error('Geçersiz avatar.');
    updates.push(`avatar_preset = $${pIdx++}`);
    params.push(avatarPreset);
  }
  if (bannerPreset !== undefined) {
    if (!isValidBannerId(bannerPreset)) throw new Error('Geçersiz banner.');
    updates.push(`banner_preset = $${pIdx++}`);
    params.push(bannerPreset);
  }
  if (bio !== undefined) {
    const trimmed = String(bio).trim().slice(0, 280);
    updates.push(`bio = $${pIdx++}`);
    params.push(trimmed || null);
  }

  if (!updates.length) return getUserProfile(userId);

  params.push(Number(userId));
  await execute(`UPDATE users SET ${updates.join(', ')} WHERE id = $${pIdx}`, params);
  return getUserProfile(userId);
}

export async function ensureUserSettings(userId) {
  const uid = Number(userId);
  const userExists = await queryOne('SELECT id FROM users WHERE id = $1', [uid]);
  if (!userExists) return false;

  const existing = await queryOne('SELECT user_id FROM user_settings WHERE user_id = $1', [uid]);
  if (!existing) {
    await execute('INSERT INTO user_settings (user_id) VALUES ($1)', [uid]);
  }
  return true;
}

export async function getUserSettings(userId) {
  const ok = await ensureUserSettings(userId);
  if (!ok) {
    return {
      emailNotifications: true,
      autoplayNext: true,
      privateProfile: false,
    };
  }
  const row = await queryOne(
    `SELECT email_notifications, autoplay_next, private_profile
     FROM user_settings WHERE user_id = $1`,
    [Number(userId)]
  );
  if (!row) {
    return {
      emailNotifications: true,
      autoplayNext: true,
      privateProfile: false,
    };
  }
  return {
    emailNotifications: !!row.email_notifications,
    autoplayNext: !!row.autoplay_next,
    privateProfile: !!row.private_profile,
  };
}

export async function updateUserSettings(userId, data) {
  await ensureUserSettings(userId);
  const updates = [];
  const params = [];
  let pIdx = 1;

  if (data.emailNotifications !== undefined) {
    updates.push(`email_notifications = $${pIdx++}`);
    params.push(!!data.emailNotifications);
  }
  if (data.autoplayNext !== undefined) {
    updates.push(`autoplay_next = $${pIdx++}`);
    params.push(!!data.autoplayNext);
  }
  if (data.privateProfile !== undefined) {
    updates.push(`private_profile = $${pIdx++}`);
    params.push(!!data.privateProfile);
  }

  if (updates.length) {
    params.push(Number(userId));
    await execute(`UPDATE user_settings SET ${updates.join(', ')} WHERE user_id = $${pIdx}`, params);
  }

  return getUserSettings(userId);
}

export async function getRecentWatch(userId, limit = 12) {
  const rows = await queryAll(
    `SELECT a.id, a.title, a.image_url, a.score, wh.episode
     FROM watch_history wh
     JOIN animes a ON a.id = wh.anime_id
     WHERE wh.user_id = $1
     ORDER BY wh.watched_at DESC
     LIMIT $2`,
    [Number(userId), limit]
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    image: r.image_url,
    score: Number(r.score).toFixed(1),
    episode: `${r.episode}. Bölüm`,
  }));
}