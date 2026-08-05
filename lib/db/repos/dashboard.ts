import { getDb } from '../client';

export interface DashboardSummary {
  totalStockG: number;
  totalStockValueNgn: number;
  itemCount: number;
  activeDeals: number;
  cashIn: number;
  cashOut: number;
  cashPosition: number;
  unresolvedAlerts: number;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const db = await getDb();

  const stock: any = await db.getFirstAsync(
    `SELECT COALESCE(SUM(weight_g),0) as g, COALESCE(SUM(value_ngn),0) as v, COUNT(*) as c
     FROM inventory_items WHERE status = 'in_stock'`
  );
  const deals: any = await db.getFirstAsync(
    `SELECT COUNT(*) as c FROM transactions WHERE status = 'pending'`
  );
  const cash: any = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(CASE WHEN direction = 'in' THEN amount_ngn ELSE 0 END),0) as cash_in,
       COALESCE(SUM(CASE WHEN direction = 'out' THEN amount_ngn ELSE 0 END),0) as cash_out
     FROM cash_ledger`
  );
  const alerts: any = await db.getFirstAsync(`SELECT COUNT(*) as c FROM alerts WHERE resolved = 0`);

  return {
    totalStockG: stock?.g ?? 0,
    totalStockValueNgn: stock?.v ?? 0,
    itemCount: stock?.c ?? 0,
    activeDeals: deals?.c ?? 0,
    cashIn: cash?.cash_in ?? 0,
    cashOut: cash?.cash_out ?? 0,
    cashPosition: (cash?.cash_in ?? 0) - (cash?.cash_out ?? 0),
    unresolvedAlerts: alerts?.c ?? 0,
  };
}

export interface ReconciliationRow {
  label: string;
  expected: number;
  recorded: number;
}

export interface SecurityScore {
  score: number; // 0-100
  band: 'good' | 'warning' | 'critical';
  unresolvedHigh: number;
  unresolvedMedium: number;
  unresolvedLow: number;
  stalePendingApprovals: number;
}

/**
 * A real, derived metric — not decoration. Starts at 100 and loses points
 * for the things that actually indicate exposure: unresolved alerts
 * (weighted by severity) and approval requests sitting open more than a
 * day. This is what the gauge on the dashboard represents.
 */
export async function getSecurityScore(): Promise<SecurityScore> {
  const db = await getDb();
  const bySeverity = await db.getAllAsync(
    `SELECT severity, COUNT(*) as c FROM alerts WHERE resolved = 0 GROUP BY severity`
  );
  const counts: Record<string, number> = { high: 0, medium: 0, low: 0 };
  for (const row of bySeverity as any[]) counts[row.severity] = row.c;

  const stale: any = await db.getFirstAsync(
    `SELECT COUNT(*) as c FROM approvals WHERE status = 'pending' AND created_at < datetime('now', '-1 day')`
  );
  const staleCount = stale?.c ?? 0;

  const penalty = counts.high * 15 + counts.medium * 8 + counts.low * 3 + staleCount * 5;
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const band: SecurityScore['band'] = score >= 80 ? 'good' : score >= 50 ? 'warning' : 'critical';

  return {
    score,
    band,
    unresolvedHigh: counts.high,
    unresolvedMedium: counts.medium,
    unresolvedLow: counts.low,
    stalePendingApprovals: staleCount,
  };
}

export interface StockByType {
  type: string;
  grams: number;
  valueNgn: number;
  pct: number;
}

export async function getStockByType(): Promise<StockByType[]> {
  const db = await getDb();
  const rows: any[] = await db.getAllAsync(
    `SELECT type, COALESCE(SUM(weight_g),0) as g, COALESCE(SUM(value_ngn),0) as v
     FROM inventory_items WHERE status = 'in_stock' GROUP BY type`
  );
  const total = rows.reduce((sum, r) => sum + r.g, 0);
  return rows
    .map((r) => ({ type: r.type, grams: r.g, valueNgn: r.v, pct: total > 0 ? r.g / total : 0 }))
    .sort((a, b) => b.grams - a.grams);
}

export interface TrendPoint {
  date: string; // YYYY-MM-DD
  totalNgn: number;
  count: number;
}

export async function getTransactionTrend(days = 14): Promise<TrendPoint[]> {
  const db = await getDb();
  const rows: any[] = await db.getAllAsync(
    `SELECT date(created_at) as d, COALESCE(SUM(amount_ngn),0) as total, COUNT(*) as c
     FROM transactions
     WHERE status = 'completed' AND created_at >= datetime('now', ?)
     GROUP BY date(created_at)`,
    [`-${days - 1} days`]
  );
  const byDate = new Map(rows.map((r) => [r.d, { totalNgn: r.total as number, count: r.c as number }]));

  const points: TrendPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const found = byDate.get(key);
    points.push({ date: key, totalNgn: found?.totalNgn ?? 0, count: found?.count ?? 0 });
  }
  return points;
}

export async function getReconciliation() {
  const db = await getDb();
  const stockByType = await db.getAllAsync(
    `SELECT type, COALESCE(SUM(weight_g),0) as g FROM inventory_items WHERE status = 'in_stock' GROUP BY type`
  );
  const cash: any = await db.getFirstAsync(
    `SELECT
       COALESCE(SUM(CASE WHEN direction = 'in' THEN amount_ngn ELSE 0 END),0) as cash_in,
       COALESCE(SUM(CASE WHEN direction = 'out' THEN amount_ngn ELSE 0 END),0) as cash_out
     FROM cash_ledger`
  );
  const completedTx: any = await db.getFirstAsync(`SELECT COUNT(*) as c FROM transactions WHERE status = 'completed'`);
  return {
    stockByType,
    systemCashPosition: (cash?.cash_in ?? 0) - (cash?.cash_out ?? 0),
    completedTransactionCount: completedTx?.c ?? 0,
  };
}
