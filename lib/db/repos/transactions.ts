import * as Crypto from 'expo-crypto';
import { getDb } from '../client';
import { logAudit } from '../audit';
import { decryptField, encryptField } from '../crypto';
import { APPROVAL_THRESHOLD_NGN } from '../types';
import type { Transaction, TransactionStatus, TransactionType, User } from '../types';
import { findItemById, updateItemCustodyAndStatus } from './inventory';
import { createAlert } from './alerts';

async function rowToTx(row: any): Promise<Transaction> {
  return {
    id: row.id,
    type: row.type,
    itemId: row.item_id,
    counterpartyCustomerId: row.counterparty_customer_id,
    transferToUserId: row.transfer_to_user_id,
    amountNgn: row.amount_ngn,
    weightG: row.weight_g,
    paymentMethod: row.payment_method,
    initiatedBy: row.initiated_by,
    approvedBy: row.approved_by,
    status: row.status,
    note: await decryptField(row.note),
    createdAt: row.created_at,
    decidedAt: row.decided_at,
  };
}

export async function listTransactions(filters?: { status?: TransactionStatus; itemId?: string }): Promise<Transaction[]> {
  const db = await getDb();
  const clauses: string[] = [];
  const args: any[] = [];
  if (filters?.status) {
    clauses.push('status = ?');
    args.push(filters.status);
  }
  if (filters?.itemId) {
    clauses.push('item_id = ?');
    args.push(filters.itemId);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = await db.getAllAsync(`SELECT * FROM transactions ${where} ORDER BY created_at DESC`, args);
  return Promise.all(rows.map(rowToTx));
}

export async function findTransactionById(id: string): Promise<Transaction | null> {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT * FROM transactions WHERE id = ?', [id]);
  return row ? rowToTx(row) : null;
}

async function writeCashLedger(transactionId: string, direction: 'in' | 'out', amountNgn: number, method: string) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO cash_ledger (id, transaction_id, direction, amount_ngn, method, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [Crypto.randomUUID(), transactionId, direction, amountNgn, method, new Date().toISOString()]
  );
}

async function applyCompletedEffects(tx: Transaction) {
  // A buy adds stock to the business; a sell removes it; a transfer moves custody only.
  if (tx.type === 'buy') {
    await updateItemCustodyAndStatus(tx.itemId, 'in_stock', tx.initiatedBy);
    await writeCashLedger(tx.id, 'out', tx.amountNgn, tx.paymentMethod);
  } else if (tx.type === 'sell') {
    await updateItemCustodyAndStatus(tx.itemId, 'sold', tx.initiatedBy);
    await writeCashLedger(tx.id, 'in', tx.amountNgn, tx.paymentMethod);
  } else {
    await updateItemCustodyAndStatus(tx.itemId, 'transferred', tx.transferToUserId ?? tx.initiatedBy);
  }
}

export async function createTransaction(
  actor: User,
  deviceName: string,
  input: {
    type: TransactionType;
    itemId: string;
    counterpartyCustomerId?: string | null;
    transferToUserId?: string | null;
    amountNgn: number;
    weightG: number;
    paymentMethod: string;
    note?: string;
  }
): Promise<Transaction> {
  if (!['owner', 'manager', 'staff'].includes(actor.role)) {
    throw new Error('Not permitted to record transactions.');
  }
  const item = await findItemById(input.itemId);
  if (!item) throw new Error('Item not found.');
  if (item.status === 'locked') throw new Error('This item is locked. An owner must unlock it first.');
  if (input.type === 'transfer' && !input.transferToUserId) {
    throw new Error('Choose who this item is being transferred to.');
  }

  const db = await getDb();
  const id = Crypto.randomUUID();
  const createdAt = new Date().toISOString();
  // The owner is the final approval authority already — routing their own
  // high-value actions to themselves would just be a deadlock.
  const needsApproval = actor.role !== 'owner' && input.amountNgn >= APPROVAL_THRESHOLD_NGN;
  const status: TransactionStatus = needsApproval ? 'pending' : 'completed';

  const tx: Transaction = {
    id,
    type: input.type,
    itemId: input.itemId,
    counterpartyCustomerId: input.counterpartyCustomerId ?? null,
    transferToUserId: input.transferToUserId ?? null,
    amountNgn: input.amountNgn,
    weightG: input.weightG,
    paymentMethod: input.paymentMethod,
    initiatedBy: actor.id,
    approvedBy: null,
    status,
    note: input.note ?? '',
    createdAt,
    decidedAt: needsApproval ? null : createdAt,
  };

  const encryptedNote = await encryptField(tx.note);
  await db.runAsync(
    `INSERT INTO transactions (id, type, item_id, counterparty_customer_id, transfer_to_user_id, amount_ngn, weight_g, payment_method, initiated_by, approved_by, status, note, created_at, decided_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, tx.type, tx.itemId, tx.counterpartyCustomerId, tx.transferToUserId, tx.amountNgn, tx.weightG, tx.paymentMethod, tx.initiatedBy, tx.approvedBy, tx.status, encryptedNote, tx.createdAt, tx.decidedAt]
  );

  await logAudit({ actor, deviceName, action: `create_transaction_${input.type}`, entityType: 'transaction', entityId: id, after: tx });

  if (needsApproval) {
    await db.runAsync(
      'INSERT INTO approvals (id, transaction_id, requested_by, approver_id, status, note, created_at, decided_at) VALUES (?, ?, ?, ?, ?, ?, ?, NULL)',
      [Crypto.randomUUID(), id, actor.id, null, 'pending', '', createdAt]
    );
    await createAlert({
      type: 'approval_required',
      severity: 'high',
      message: `${actor.name} requested a ${input.type} of ${new Intl.NumberFormat('en-NG').format(input.amountNgn)} NGN — above the approval threshold.`,
      relatedEntityId: id,
    });
  } else {
    await applyCompletedEffects(tx);
  }

  return tx;
}

export async function decideApproval(
  actor: User,
  deviceName: string,
  approvalId: string,
  decision: 'approved' | 'rejected',
  note?: string
): Promise<void> {
  if (!['owner', 'manager'].includes(actor.role)) throw new Error('Only a manager or the owner can approve transactions.');
  const db = await getDb();
  const approvalRow: any = await db.getFirstAsync('SELECT * FROM approvals WHERE id = ?', [approvalId]);
  if (!approvalRow) throw new Error('Approval request not found.');
  if (approvalRow.status !== 'pending') throw new Error('This request has already been decided.');
  if (approvalRow.requested_by === actor.id) throw new Error('You cannot approve your own request.');

  const tx = await findTransactionById(approvalRow.transaction_id);
  if (!tx) throw new Error('Transaction not found.');

  const decidedAt = new Date().toISOString();
  await db.runAsync('UPDATE approvals SET status = ?, approver_id = ?, note = ?, decided_at = ? WHERE id = ?', [
    decision,
    actor.id,
    note ?? '',
    decidedAt,
    approvalId,
  ]);

  const newTxStatus: TransactionStatus = decision === 'approved' ? 'completed' : 'rejected';
  await db.runAsync('UPDATE transactions SET status = ?, approved_by = ?, decided_at = ? WHERE id = ?', [
    newTxStatus,
    actor.id,
    decidedAt,
    tx.id,
  ]);

  const updatedTx = { ...tx, status: newTxStatus, approvedBy: actor.id, decidedAt };
  await logAudit({
    actor,
    deviceName,
    action: decision === 'approved' ? 'approve_transaction' : 'reject_transaction',
    entityType: 'transaction',
    entityId: tx.id,
    before: tx,
    after: updatedTx,
  });

  if (decision === 'approved') {
    await applyCompletedEffects(updatedTx);
  }
}

export interface ApprovalRow {
  id: string;
  transaction_id: string;
  requested_by: string;
  approver_id: string | null;
  status: 'pending' | 'approved' | 'rejected';
  note: string;
  created_at: string;
  decided_at: string | null;
}

export async function getApprovalForTransaction(transactionId: string): Promise<ApprovalRow | null> {
  const db = await getDb();
  return db.getFirstAsync<ApprovalRow>('SELECT * FROM approvals WHERE transaction_id = ? ORDER BY created_at DESC LIMIT 1', [transactionId]);
}

export interface PendingApprovalRow extends ApprovalRow {
  tx_type: TransactionType;
  tx_amount: number;
  tx_item_id: string;
}

export async function listPendingApprovals(): Promise<PendingApprovalRow[]> {
  const db = await getDb();
  return db.getAllAsync<PendingApprovalRow>(
    `SELECT approvals.*, transactions.type as tx_type, transactions.amount_ngn as tx_amount, transactions.item_id as tx_item_id
     FROM approvals JOIN transactions ON approvals.transaction_id = transactions.id
     WHERE approvals.status = 'pending' ORDER BY approvals.created_at ASC`
  );
}
