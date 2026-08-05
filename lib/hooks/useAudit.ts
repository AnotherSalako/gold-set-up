import { useQuery } from '@tanstack/react-query';
import { listAuditLog } from '../db/audit';
import { qk } from './queryKeys';
import type { AuditLogEntry } from '../db/types';

export function useAuditLog(filters?: { actorId?: string; entityType?: string; limit?: number }) {
  return useQuery<AuditLogEntry[]>({ queryKey: qk.auditLog(filters), queryFn: () => listAuditLog(filters) });
}
