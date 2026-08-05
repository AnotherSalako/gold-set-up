import * as Crypto from 'expo-crypto';
import { getDb } from '../client';
import { logAudit } from '../audit';
import { decryptField, encryptField } from '../crypto';
import type { Customer, User } from '../types';

async function rowToCustomer(row: any): Promise<Customer> {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    idNote: await decryptField(row.id_note),
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

export async function listCustomers(): Promise<Customer[]> {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT * FROM customers ORDER BY name');
  return Promise.all(rows.map(rowToCustomer));
}

export async function findCustomerById(id: string): Promise<Customer | null> {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT * FROM customers WHERE id = ?', [id]);
  return row ? rowToCustomer(row) : null;
}

export async function createCustomer(
  actor: User,
  deviceName: string,
  input: { name: string; phone: string; idNote?: string }
): Promise<Customer> {
  if (actor.role === 'auditor') throw new Error('Auditors have read-only access.');
  const db = await getDb();
  const id = Crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const encryptedNote = await encryptField(input.idNote);
  await db.runAsync(
    'INSERT INTO customers (id, name, phone, id_note, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [id, input.name, input.phone, encryptedNote, actor.id, createdAt]
  );
  const customer: Customer = { id, name: input.name, phone: input.phone, idNote: input.idNote ?? '', createdBy: actor.id, createdAt };
  await logAudit({ actor, deviceName, action: 'create_customer', entityType: 'customer', entityId: id, after: customer });
  return customer;
}

export async function transactionsForCustomer(customerId: string) {
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM transactions WHERE counterparty_customer_id = ? ORDER BY created_at DESC', [customerId]);
}
