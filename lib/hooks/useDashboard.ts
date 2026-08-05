import { useQuery } from '@tanstack/react-query';
import {
  getDashboardSummary,
  getReconciliation,
  getSecurityScore,
  getStockByType,
  getTransactionTrend,
  type DashboardSummary,
  type SecurityScore,
  type StockByType,
  type TrendPoint,
} from '../db/repos/dashboard';
import { qk } from './queryKeys';

export function useDashboardSummary() {
  return useQuery<DashboardSummary>({ queryKey: qk.dashboard, queryFn: getDashboardSummary });
}

export function useReconciliation() {
  return useQuery<Awaited<ReturnType<typeof getReconciliation>>>({ queryKey: qk.reconciliation, queryFn: getReconciliation });
}

export function useSecurityScore() {
  return useQuery<SecurityScore>({ queryKey: ['dashboard', 'security-score'], queryFn: getSecurityScore });
}

export function useStockByType() {
  return useQuery<StockByType[]>({ queryKey: ['dashboard', 'stock-by-type'], queryFn: getStockByType });
}

export function useTransactionTrend(days = 14) {
  return useQuery<TrendPoint[]>({ queryKey: ['dashboard', 'trend', days], queryFn: () => getTransactionTrend(days) });
}
