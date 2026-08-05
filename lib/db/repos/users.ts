import * as Crypto from 'expo-crypto';
import { getDb } from '../client';
import { logAudit } from '../audit';
import type { Device, Session, User } from '../types';

function rowToUser(row: any): User {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    role: row.role,
    pin: row.pin,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function listUsers(): Promise<User[]> {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT * FROM users ORDER BY role, name');
  return rows.map(rowToUser);
}

export async function findUserById(id: string): Promise<User | null> {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT * FROM users WHERE id = ?', [id]);
  return row ? rowToUser(row) : null;
}

export async function findUserByPhone(phone: string): Promise<User | null> {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT * FROM users WHERE phone = ?', [phone]);
  return row ? rowToUser(row) : null;
}

/**
 * Owner-only: enable/disable a staff account. Disabling is the safe
 * alternative to deleting a user — history stays intact.
 */
export async function setUserStatus(actor: User, deviceName: string, userId: string, status: 'active' | 'disabled') {
  if (actor.role !== 'owner') throw new Error('Only the owner can change account status.');
  const db = await getDb();
  const before = await findUserById(userId);
  await db.runAsync('UPDATE users SET status = ? WHERE id = ?', [status, userId]);
  const after = await findUserById(userId);
  await logAudit({
    actor,
    deviceName,
    action: status === 'disabled' ? 'disable_user' : 'enable_user',
    entityType: 'user',
    entityId: userId,
    before,
    after,
  });
}

export async function registerDevice(userId: string, deviceName: string, platform: string): Promise<Device> {
  const db = await getDb();
  const existing = await db.getFirstAsync(
    'SELECT * FROM devices WHERE user_id = ? AND device_name = ?',
    [userId, deviceName]
  );
  const now = new Date().toISOString();
  if (existing) {
    await db.runAsync('UPDATE devices SET last_seen_at = ? WHERE id = ?', [now, (existing as any).id]);
    return { ...(existing as any), lastSeenAt: now, trusted: !!(existing as any).trusted } as Device;
  }
  const id = Crypto.randomUUID();
  await db.runAsync(
    'INSERT INTO devices (id, user_id, device_name, platform, last_seen_at, trusted) VALUES (?, ?, ?, ?, ?, ?)',
    [id, userId, deviceName, platform, now, 0]
  );
  return { id, userId, deviceName, platform, lastSeenAt: now, trusted: false };
}

export async function createSession(userId: string, deviceId: string, ttlMinutes = 15): Promise<Session> {
  const db = await getDb();
  const id = Crypto.randomUUID();
  const startedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + ttlMinutes * 60_000).toISOString();
  await db.runAsync(
    'INSERT INTO sessions (id, user_id, device_id, started_at, expires_at, revoked_at) VALUES (?, ?, ?, ?, ?, NULL)',
    [id, userId, deviceId, startedAt, expiresAt]
  );
  return { id, userId, deviceId, startedAt, expiresAt, revokedAt: null };
}

export async function getSession(sessionId: string): Promise<Session | null> {
  const db = await getDb();
  const row: any = await db.getFirstAsync('SELECT * FROM sessions WHERE id = ?', [sessionId]);
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    deviceId: row.device_id,
    startedAt: row.started_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
  };
}

export async function extendSession(sessionId: string, ttlMinutes = 15): Promise<void> {
  const db = await getDb();
  const expiresAt = new Date(Date.now() + ttlMinutes * 60_000).toISOString();
  await db.runAsync('UPDATE sessions SET expires_at = ? WHERE id = ?', [expiresAt, sessionId]);
}

export async function revokeSession(sessionId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE sessions SET revoked_at = ? WHERE id = ?', [new Date().toISOString(), sessionId]);
}
