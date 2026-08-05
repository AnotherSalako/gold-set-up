import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useInventory } from '@/lib/hooks/useInventory';
import { useTransactions } from '@/lib/hooks/useTransactions';
import { formatNgn, timeAgo } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Chip } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import type { InventoryItem, TransactionStatus } from '@/lib/db/types';

const STATUS_FILTERS: { key: TransactionStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'rejected', label: 'Rejected' },
];

const TYPE_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  buy: 'arrow-down-circle-outline',
  sell: 'arrow-up-circle-outline',
  transfer: 'swap-horizontal-outline',
};

export default function TransactionsList() {
  const { user } = useAuth();
  const [status, setStatus] = useState<TransactionStatus | 'all'>('all');
  const { data: tx, isLoading } = useTransactions(status === 'all' ? undefined : { status });
  const { data: items } = useInventory();
  const canWrite = user?.role !== 'auditor';

  const itemLabel = (id: string) => items?.find((i: InventoryItem) => i.id === id)?.label ?? 'Item';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title="Deals"
        subtitle={isLoading ? undefined : `${tx?.length ?? 0} transactions`}
        right={
          canWrite ? (
            <Pressable onPress={() => router.push('/(app)/(tabs)/transactions/new')} style={styles.addBtn} hitSlop={8}>
              <Ionicons name="add" size={22} color={colors.bg} />
            </Pressable>
          ) : undefined
        }
      />
      <View style={styles.chipRow}>
        {STATUS_FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} active={status === f.key} onPress={() => setStatus(f.key)} />
        ))}
      </View>
      <FlatList
        data={tx ?? []}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        ListEmptyComponent={!isLoading ? <EmptyState icon="swap-horizontal-outline" title="No transactions here" /> : null}
        renderItem={({ item: t }) => (
          <Card onPress={() => router.push(`/(app)/(tabs)/transactions/${t.id}`)}>
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <Ionicons name={TYPE_ICON[t.type]} size={20} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{t.type.charAt(0).toUpperCase() + t.type.slice(1)} · {itemLabel(t.itemId)}</Text>
                <Text style={styles.meta}>{timeAgo(t.createdAt)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                {t.amountNgn > 0 && <Text style={styles.amount}>{formatNgn(t.amountNgn)}</Text>}
                <Badge label={t.status} status={t.status} />
              </View>
            </View>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  addBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  chipRow: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, flexWrap: 'wrap' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  meta: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  amount: { color: colors.gold, fontWeight: '700', fontSize: 13 },
});
