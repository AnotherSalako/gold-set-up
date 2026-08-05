import * as Crypto from 'expo-crypto';
import { getDb } from '../client';
import { logAudit } from '../audit';
import type { InventoryItem, InventoryStatus, InventoryType, User } from '../types';

function rowToItem(row: any): InventoryItem {
  return {
    id: row.id,
    type: row.type,
    label: row.label,
    weightG: row.weight_g,
    purity: row.purity,
    source: row.source,
    status: row.status,
    currentCustodianId: row.current_custodian_id,
    valueNgn: row.value_ngn,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listInventory(filters?: { type?: InventoryType; status?: InventoryStatus }): Promise<InventoryItem[]> {
  const db = await getDb();
  const clauses: string[] = [];
  const args: any[] = [];
  if (filters?.type) {
    clauses.push('type = ?');
    args.push(filters.type);
  }
  if (filters?.status) {
    clauses.push('status = ?');
    args.push(filters.status);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = await db.getAllAsync(`SELECT * FROM inventory_items ${where} ORDER BY updated_at DESC`, args);
  return rows.map(rowToItem);
}

export async function findItemById(id: string): Promise<InventoryItem | null> {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT * FROM inventory_items WHERE id = ?', [id]);
  return row ? rowToItem(row) : null;
}

export async function itemHistory(itemId: string) {
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM transactions WHERE item_id = ? ORDER BY created_at DESC', [itemId]);
}

export async function createInventoryItem(
  actor: User,
  deviceName: string,
  input: { type: InventoryType; label: string; weightG: number; purity: string; source: string; valueNgn: number }
): Promise<InventoryItem> {
  if (!['owner', 'manager', 'staff'].includes(actor.role)) throw new Error('Not permitted to add inventory.');
  const db = await getDb();
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();
  const item: InventoryItem = {
    id,
    type: input.type,
    label: input.label,
    weightG: input.weightG,
    purity: input.purity,
    source: input.source,
    status: 'in_stock',
    currentCustodianId: actor.id,
    valueNgn: input.valueNgn,
    createdBy: actor.id,
    createdAt: now,
    updatedAt: now,
  };
  await db.runAsync(
    `INSERT INTO inventory_items (id, type, label, weight_g, purity, source, status, current_custodian_id, value_ngn, created_by, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, item.type, item.label, item.weightG, item.purity, item.source, item.status, item.currentCustodianId, item.valueNgn, item.createdBy, now, now]
  );
  await logAudit({ actor, deviceName, action: 'create_inventory_item', entityType: 'inventory_item', entityId: id, after: item });
  return item;
}

/**
 * Locking, not deleting: a locked item can't be sold/transferred until
 * the owner unlocks it. This is the app's stand-in for "delete."
 */
export async function setItemLock(actor: User, deviceName: string, itemId: string, locked: boolean) {
  if (actor.role !== 'owner') throw new Error('Only the owner can lock or unlock a record.');
  const db = await getDb();
  const before = await findItemById(itemId);
  if (!before) throw new Error('Item not found.');
  const status: InventoryStatus = locked ? 'locked' : 'in_stock';
  const now = new Date().toISOString();
  await db.runAsync('UPDATE inventory_items SET status = ?, updated_at = ? WHERE id = ?', [status, now, itemId]);
  const after = await findItemById(itemId);
  await logAudit({
    actor,
    deviceName,
    action: locked ? 'lock_item' : 'unlock_item',
    entityType: 'inventory_item',
    entityId: itemId,
    before,
    after,
  });
}

export async function updateItemCustodyAndStatus(
  itemId: string,
  status: InventoryStatus,
  custodianId: string
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE inventory_items SET status = ?, current_custodian_id = ?, updated_at = ? WHERE id = ?',
    [status, custodianId, new Date().toISOString(), itemId]
  );
}
