import { FlatList, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { colors, spacing } from '@/constants/theme';
import { usePendingApprovals } from '@/lib/hooks/useTransactions';
import { useInventory } from '@/lib/hooks/useInventory';
import { useUsers } from '@/lib/hooks/useUsers';
import { formatNgn, timeAgo } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import type { InventoryItem, User } from '@/lib/db/types';
import type { PendingApprovalRow } from '@/lib/db/repos/transactions';

export default function Approvals() {
  const { data: approvals, isLoading } = usePendingApprovals();
  const { data: items } = useInventory();
  const { data: users } = useUsers();

  const itemLabel = (id: string) => items?.find((i: InventoryItem) => i.id === id)?.label ?? 'Item';
  const userName = (id: string) => users?.find((u: User) => u.id === id)?.name ?? 'Unknown';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Approvals" subtitle="Waiting on your decision" showBack />
      <FlatList
        data={approvals ?? []}
        keyExtractor={(a: PendingApprovalRow) => a.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        ListEmptyComponent={!isLoading ? <EmptyState icon="checkmark-done-outline" title="Nothing waiting" message="All high-value transactions are cleared." /> : null}
        renderItem={({ item: a }: { item: PendingApprovalRow }) => (
          <Card onPress={() => router.push(`/(app)/(tabs)/transactions/${a.transaction_id}`)}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{a.tx_type.toUpperCase()} · {itemLabel(a.tx_item_id)}</Text>
                <Text style={styles.meta}>Requested by {userName(a.requested_by)} · {timeAgo(a.created_at)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={styles.amount}>{formatNgn(a.tx_amount)}</Text>
                <Badge label="pending" status="pending" />
              </View>
            </View>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  meta: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  amount: { color: colors.gold, fontWeight: '700', fontSize: 13 },
});
