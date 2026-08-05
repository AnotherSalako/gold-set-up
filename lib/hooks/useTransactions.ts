import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createTransaction, decideApproval, findTransactionById, getApprovalForTransaction, listPendingApprovals, listTransactions } from '../db/repos/transactions';
import { qk } from './queryKeys';
import { useAuth } from '../auth/AuthContext';
import type { Transaction, TransactionStatus, User } from '../db/types';

export function useTransactions(filters?: { status?: TransactionStatus; itemId?: string }) {
  return useQuery<Transaction[]>({ queryKey: qk.transactions(filters), queryFn: () => listTransactions(filters) });
}

export function useTransaction(id: string) {
  return useQuery<Transaction | null>({ queryKey: qk.transaction(id), queryFn: () => findTransactionById(id), enabled: !!id });
}

export function usePendingApprovals() {
  return useQuery<Awaited<ReturnType<typeof listPendingApprovals>>>({ queryKey: qk.pendingApprovals, queryFn: listPendingApprovals });
}

export function useApprovalForTransaction(transactionId: string) {
  return useQuery<Awaited<ReturnType<typeof getApprovalForTransaction>>>({
    queryKey: ['approvals', 'for-tx', transactionId],
    queryFn: () => getApprovalForTransaction(transactionId),
    enabled: !!transactionId,
  });
}

function invalidateTxRelated(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['transactions'] });
  qc.invalidateQueries({ queryKey: ['inventory'] });
  qc.invalidateQueries({ queryKey: qk.dashboard });
  qc.invalidateQueries({ queryKey: qk.reconciliation });
  qc.invalidateQueries({ queryKey: qk.pendingApprovals });
  qc.invalidateQueries({ queryKey: qk.auditLog() });
  qc.invalidateQueries({ queryKey: qk.alerts() });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  const { user, deviceName } = useAuth();
  return useMutation({
    mutationFn: (input: Parameters<typeof createTransaction>[2]) => createTransaction(user as User, deviceName, input),
    onSuccess: () => invalidateTxRelated(qc),
  });
}

export function useDecideApproval() {
  const qc = useQueryClient();
  const { user, deviceName } = useAuth();
  return useMutation({
    mutationFn: (input: { approvalId: string; decision: 'approved' | 'rejected'; note?: string }) =>
      decideApproval(user as User, deviceName, input.approvalId, input.decision, input.note),
    onSuccess: () => invalidateTxRelated(qc),
  });
}
