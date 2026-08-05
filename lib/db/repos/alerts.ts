import * as Crypto from 'expo-crypto';
import { getDb } from '../client';
import type { Alert, AlertSeverity } from '../types';

function rowToAlert(row: any): Alert {
  return {
    id: row.id,
    type: row.type,
    severity: row.severity,
    message: row.message,
    relatedEntityId: row.related_entity_id,
    resolved: !!row.resolved,
    createdAt: row.created_at,
  };
}

export async function createAlert(input: {
  type: string;
  severity: AlertSeverity;
  message: string;
  relatedEntityId?: string | null;
}): Promise<Alert> {
  const db = await getDb();
  const id = Crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO alerts (id, type, severity, message, related_entity_id, resolved, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)',
    [id, input.type, input.severity, input.message, input.relatedEntityId ?? null, createdAt]
  );
  return { id, type: input.type, severity: input.severity, message: input.message, relatedEntityId: input.relatedEntityId ?? null, resolved: false, createdAt };
}

export async function listAlerts(filters?: { resolved?: boolean }): Promise<Alert[]> {
  const db = await getDb();
  const where = filters?.resolved !== undefined ? 'WHERE resolved = ?' : '';
  const args = filters?.resolved !== undefined ? [filters.resolved ? 1 : 0] : [];
  const rows = await db.getAllAsync(`SELECT * FROM alerts ${where} ORDER BY created_at DESC`, args);
  return rows.map(rowToAlert);
}

export async function resolveAlert(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE alerts SET resolved = 1 WHERE id = ?', [id]);
}
