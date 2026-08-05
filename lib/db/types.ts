export type Role = 'owner' | 'manager' | 'staff' | 'auditor';

export type UserStatus = 'active' | 'disabled';

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: Role;
  pin: string;
  status: UserStatus;
  createdAt: string;
}

export interface Device {
  id: string;
  userId: string;
  deviceName: string;
  platform: string;
  lastSeenAt: string;
  trusted: boolean;
}

export interface Session {
  id: string;
  userId: string;
  deviceId: string;
  startedAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export type InventoryType = 'bar' | 'dust' | 'jewelry' | 'consignment';
export type InventoryStatus = 'in_stock' | 'sold' | 'transferred' | 'locked';

export interface InventoryItem {
  id: string;
  type: InventoryType;
  label: string;
  weightG: number;
  purity: string;
  source: string;
  status: InventoryStatus;
  currentCustodianId: string;
  valueNgn: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'buy' | 'sell' | 'transfer';
export type TransactionStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export interface Transaction {
  id: string;
  type: TransactionType;
  itemId: string;
  counterpartyCustomerId: string | null;
  transferToUserId: string | null;
  amountNgn: number;
  weightG: number;
  paymentMethod: string;
  initiatedBy: string;
  approvedBy: string | null;
  status: TransactionStatus;
  note: string;
  createdAt: string;
  decidedAt: string | null;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  idNote: string;
  createdBy: string;
  createdAt: string;
}

export interface CashLedgerEntry {
  id: string;
  transactionId: string;
  direction: 'in' | 'out';
  amountNgn: number;
  method: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  action: string;
  entityType: string;
  entityId: string;
  beforeJson: string | null;
  afterJson: string | null;
  deviceName: string;
  createdAt: string;
}

export type AlertSeverity = 'low' | 'medium' | 'high';

export interface Alert {
  id: string;
  type: string;
  severity: AlertSeverity;
  message: string;
  relatedEntityId: string | null;
  resolved: boolean;
  createdAt: string;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ApprovalRequest {
  id: string;
  transactionId: string;
  requestedBy: string;
  approverId: string | null;
  status: ApprovalStatus;
  note: string;
  createdAt: string;
  decidedAt: string | null;
}

export const APPROVAL_THRESHOLD_NGN = 2_000_000;
