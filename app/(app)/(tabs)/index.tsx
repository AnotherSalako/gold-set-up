import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { colors, roleLabels, spacing, typography } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useDashboardSummary, useSecurityScore, useStockByType, useTransactionTrend } from '@/lib/hooks/useDashboard';
import { useAuditLog } from '@/lib/hooks/useAudit';
import { usePendingApprovals } from '@/lib/hooks/useTransactions';
import { formatGrams, formatNgn, timeAgo } from '@/lib/format';
import { StatTile } from '@/components/ui/StatTile';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LiquidButton } from '@/components/ui/LiquidButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { DecorativeBackground } from '@/components/ui/DecorativeBackground';
import { SecurityMeter } from '@/components/charts/SecurityMeter';
import { StockDonut } from '@/components/charts/StockDonut';
import { TrendLine } from '@/components/charts/TrendLine';
import type { AuditLogEntry } from '@/lib/db/types';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { data: summary, isLoading } = useDashboardSummary();
  const { data: recent } = useAuditLog({ limit: 6 });
  const { data: pending } = usePendingApprovals();
  const { data: security } = useSecurityScore();
  const { data: stockByType } = useStockByType();
  const { data: trend } = useTransactionTrend(14);
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const canWrite = user?.role !== 'auditor';

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await qc.invalidateQueries();
    setRefreshing(false);
  }, [qc]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DecorativeBackground />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} />}
      >
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 }}>
          <Avatar name={user?.name ?? '?'} />
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name?.split(' ')[0]}</Text>
          </View>
        </View>
        <Pressable onPress={() => router.push('/(app)/alerts')} style={styles.bellBtn} hitSlop={8}>
          <Ionicons name="notifications-outline" size={19} color={colors.textPrimary} />
          {!!summary?.unresolvedAlerts && <View style={styles.bellDot} />}
        </Pressable>
        <Badge label={roleLabels[user?.role ?? ''] ?? ''} tone="gold" />
      </View>

      <View style={styles.statsGrid}>
        <StatTile
          icon="cube-outline"
          label="Stock on hand"
          value={isLoading ? '—' : formatGrams(summary?.totalStockG ?? 0)}
          numericValue={isLoading ? undefined : summary?.totalStockG ?? 0}
          formatValue={formatGrams}
          sub={isLoading ? undefined : `${summary?.itemCount ?? 0} items · ${formatNgn(summary?.totalStockValueNgn ?? 0)}`}
          accent="gold"
        />
        <StatTile
          icon="wallet-outline"
          label="Cash position"
          value={isLoading ? '—' : formatNgn(summary?.cashPosition ?? 0)}
          numericValue={isLoading ? undefined : summary?.cashPosition ?? 0}
          formatValue={formatNgn}
          sub={isLoading ? undefined : `In ${formatNgn(summary?.cashIn ?? 0)} · Out ${formatNgn(summary?.cashOut ?? 0)}`}
          accent={(summary?.cashPosition ?? 0) < 0 ? 'danger' : 'success'}
        />
        <StatTile
          icon="swap-horizontal-outline"
          label="Active deals"
          value={String(summary?.activeDeals ?? 0)}
          numericValue={isLoading ? undefined : summary?.activeDeals ?? 0}
          formatValue={(n) => String(Math.round(n))}
          sub="awaiting completion"
          accent={(summary?.activeDeals ?? 0) > 0 ? 'warning' : undefined}
        />
        <StatTile
          icon="warning-outline"
          label="Alerts"
          value={String(summary?.unresolvedAlerts ?? 0)}
          numericValue={isLoading ? undefined : summary?.unresolvedAlerts ?? 0}
          formatValue={(n) => String(Math.round(n))}
          sub="need attention"
          accent={(summary?.unresolvedAlerts ?? 0) > 0 ? 'danger' : 'success'}
        />
      </View>

      {canWrite && (
        <View style={styles.actionsRow}>
          <View style={{ flex: 1 }}>
            <LiquidButton label="New transaction" variant="ink" onPress={() => router.push('/(app)/(tabs)/transactions/new')} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Add inventory" variant="secondary" onPress={() => router.push('/(app)/(tabs)/inventory/new')} />
          </View>
        </View>
      )}

      {(user?.role === 'owner' || user?.role === 'manager') && !!pending?.length && (
        <Card onPress={() => router.push('/(app)/approvals')} accent={colors.warning}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Ionicons name="alert-circle" size={22} color={colors.warning} />
            <View style={{ flex: 1 }}>
              <Text style={styles.approvalTitle}>{pending.length} pending approval{pending.length > 1 ? 's' : ''}</Text>
              <Text style={styles.approvalSub}>Above the approval threshold — needs your decision</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </Card>
      )}

      <Text style={styles.sectionTitle}>Security score</Text>
      <Card tone="clear">{security ? <SecurityMeter data={security} /> : null}</Card>

      <Text style={styles.sectionTitle}>Stock by type</Text>
      <Card>{stockByType ? <StockDonut data={stockByType} /> : null}</Card>

      <Text style={styles.sectionTitle}>Transaction volume — last 14 days</Text>
      <Card tone="ink">{trend ? <TrendLine data={trend} /> : null}</Card>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Recent activity</Text>
        <Text style={styles.sectionLink} onPress={() => router.push('/(app)/activity-log')}>View all</Text>
      </View>
      <Card style={{ padding: 0 }}>
        {!recent?.length ? (
          <EmptyState icon="time-outline" title="No activity yet" />
        ) : (
          recent.map((entry: AuditLogEntry, idx: number) => {
            const { icon, color } = activityIcon(entry.action);
            return (
              <View key={entry.id} style={[styles.activityRow, idx !== recent.length - 1 && styles.activityRowBorder]}>
                <View style={[styles.activityIconWrap, { backgroundColor: color + '1F' }]}>
                  <Ionicons name={icon} size={12} color={color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.activityText}>
                    <Text style={{ fontWeight: '700' }}>{entry.actorName}</Text> {readableAction(entry.action)}
                  </Text>
                  <Text style={styles.activitySub}>{entry.deviceName} · {timeAgo(entry.createdAt)}</Text>
                </View>
              </View>
            );
          })
        )}
      </Card>

      <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}

function readableAction(action: string): string {
  return action
    .replace(/_/g, ' ')
    .replace('create transaction ', 'recorded a ')
    .replace('approve transaction', 'approved a transaction')
    .replace('reject transaction', 'rejected a transaction');
}

function activityIcon(action: string): { icon: keyof typeof Ionicons.glyphMap; color: string } {
  if (action.includes('sell')) return { icon: 'arrow-up-circle-outline', color: colors.success };
  if (action.includes('buy')) return { icon: 'arrow-down-circle-outline', color: colors.info };
  if (action.includes('transfer')) return { icon: 'swap-horizontal-outline', color: colors.info };
  if (action.startsWith('approve')) return { icon: 'checkmark-circle-outline', color: colors.success };
  if (action.startsWith('reject')) return { icon: 'close-circle-outline', color: colors.danger };
  if (action.includes('lock')) return { icon: 'lock-closed-outline', color: colors.warning };
  if (action === 'login') return { icon: 'log-in-outline', color: colors.gold };
  if (action === 'logout') return { icon: 'log-out-outline', color: colors.textMuted };
  if (action.includes('customer')) return { icon: 'person-add-outline', color: colors.gold };
  if (action.includes('inventory')) return { icon: 'cube-outline', color: colors.gold };
  if (action.includes('disable')) return { icon: 'ban-outline', color: colors.danger };
  if (action.includes('enable')) return { icon: 'checkmark-circle-outline', color: colors.success };
  return { icon: 'ellipse', color: colors.gold };
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.md, gap: spacing.md, paddingTop: 56 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  greeting: { color: colors.textSecondary, fontSize: 12 },
  userName: { ...typography.title, color: colors.textPrimary },
  bellBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  bellDot: { position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.danger, borderWidth: 1.5, borderColor: colors.bg },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  actionsRow: { flexDirection: 'row', gap: spacing.md },
  approvalTitle: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  approvalSub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  sectionTitle: { ...typography.subtitle, color: colors.textPrimary, marginTop: spacing.sm },
  sectionLink: { color: colors.gold, fontSize: 12, fontWeight: '600' },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, paddingHorizontal: spacing.sm },
  activityRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
  activityIconWrap: { width: 24, height: 24, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  activityText: { color: colors.textSecondary, fontSize: 12, lineHeight: 16 },
  activitySub: { color: colors.textMuted, fontSize: 10.5, marginTop: 1 },
});
