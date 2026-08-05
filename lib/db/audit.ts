import * as Crypto from 'expo-crypto';
import { getDb } from './client';
import { decryptField, encryptField } from './crypto';
import type { AuditLogEntry, User } from './types';

/**
 * The only function in this codebase that writes to audit_log.
 * Every mutating repo function must route through this so the trail
 * can't be silently skipped by a caller. There is deliberately no
 * updateAudit/deleteAudit export.
 */
export async function logAudit(params: {
  actor: User;
  deviceName: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
}): Promise<void> {
  const db = await getDb();
  const id = Crypto.randomUUID();
  // The diff itself can carry the same sensitive fields as the record it
  // describes (a customer ID note, a transaction note), so it gets the
  // same AES-256-GCM treatment as the source columns before it's stored.
  const beforeEncrypted = params.before !== undefined ? await encryptField(JSON.stringify(params.before)) : null;
  const afterEncrypted = params.after !== undefined ? await encryptField(JSON.stringify(params.after)) : null;
  await db.runAsync(
    `INSERT INTO audit_log (id, actor_id, actor_name, actor_role, action, entity_type, entity_id, before_json, after_json, device_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      params.actor.id,
      params.actor.name,
      params.actor.role,
      params.action,
      params.entityType,
      params.entityId,
      beforeEncrypted,
      afterEncrypted,
      params.deviceName,
      new Date().toISOString(),
    ]
  );
}

async function rowToEntry(row: any): Promise<AuditLogEntry> {
  return {
    id: row.id,
    actorId: row.actor_id,
    actorName: row.actor_name,
    actorRole: row.actor_role,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    beforeJson: row.before_json ? await decryptField(row.before_json) : null,
    afterJson: row.after_json ? await decryptField(row.after_json) : null,
    deviceName: row.device_name,
    createdAt: row.created_at,
  };
}

export async function listAuditLog(filters?: {
  actorId?: string;
  entityType?: string;
  limit?: number;
}): Promise<AuditLogEntry[]> {
  const db = await getDb();
  const clauses: string[] = [];
  const args: any[] = [];
  if (filters?.actorId) {
    clauses.push('actor_id = ?');
    args.push(filters.actorId);
  }
  if (filters?.entityType) {
    clauses.push('entity_type = ?');
    args.push(filters.entityType);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const limit = filters?.limit ?? 200;
  const rows = await db.getAllAsync(
    `SELECT * FROM audit_log ${where} ORDER BY created_at DESC LIMIT ?`,
    [...args, limit]
  );
  return Promise.all(rows.map(rowToEntry));
}
