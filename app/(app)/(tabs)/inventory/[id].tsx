import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useInventoryItem, useItemHistory, useSetItemLock } from '@/lib/hooks/useInventory';
import { useUsers } from '@/lib/hooks/useUsers';
import { formatDateTime, formatGrams, formatNgn } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import type { User } from '@/lib/db/types';

export default function InventoryDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { data: item } = useInventoryItem(id);
  const { data: history } = useItemHistory(id);
  const { data: users } = useUsers();
  const setLock = useSetItemLock();

  const userName = (uid: string) => users?.find((u: User) => u.id === uid)?.name ?? 'Unknown';

  if (!item) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={item.label} showBack right={<Badge label={item.status.replace('_', ' ')} status={item.status} />} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={{ gap: spacing.md }}>
          <Row label="Type" value={item.type} />
          <Row label="Weight" value={formatGrams(item.weightG)} />
          <Row label="Purity" value={item.purity} />
          <Row label="Estimated value" value={formatNgn(item.valueNgn)} valueColor={colors.gold} />
          <Row label="Source" value={item.source} />
          <Row label="Current custodian" value={userName(item.currentCustodianId)} />
          <Row label="Added by" value={userName(item.createdBy)} />
          <Row label="Last updated" value={formatDateTime(item.updatedAt)} />
        </Card>

        {user?.role === 'owner' && (
          <Button
            label={item.status === 'locked' ? 'Unlock record' : 'Lock record'}
            variant={item.status === 'locked' ? 'secondary' : 'danger'}
            onPress={() => setLock.mutate({ itemId: item.id, locked: item.status !== 'locked' })}
            loading={setLock.isPending}
          />
        )}

        <Text style={styles.sectionTitle}>Transaction history</Text>
        {!history?.length ? (
          <EmptyState icon="time-outline" title="No transactions yet" message="Every buy, sell, or transfer touching this item will appear here." />
        ) : (
          <View style={{ gap: spacing.sm }}>
            {history.map((h: any) => (
              <Card key={h.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.txType}>{h.type.toUpperCase()}</Text>
                  <Badge label={h.status} status={h.status} />
                </View>
                <Text style={styles.txMeta}>{formatDateTime(h.created_at)} · by {userName(h.initiated_by)}</Text>
                {h.amount_ngn > 0 && <Text style={styles.txAmount}>{formatNgn(h.amount_ngn)}</Text>}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowLabel: { color: colors.textMuted, fontSize: 13 },
  rowValue: { color: colors.textPrimary, fontSize: 13, fontWeight: '600', textTransform: 'capitalize', maxWidth: '60%', textAlign: 'right' },
  sectionTitle: { color: colors.textPrimary, fontWeight: '700', fontSize: 15, marginTop: spacing.sm },
  txType: { color: colors.textPrimary, fontWeight: '700', fontSize: 13, letterSpacing: 0.4 },
  txMeta: { color: colors.textMuted, fontSize: 11, marginTop: 6 },
  txAmount: { color: colors.gold, fontWeight: '700', fontSize: 13, marginTop: 6 },
});
