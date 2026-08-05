import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors, spacing } from '@/constants/theme';
import { useCustomer, useCustomerTransactions } from '@/lib/hooks/useCustomers';
import { useInventory } from '@/lib/hooks/useInventory';
import { formatDateTime, formatNgn } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import type { InventoryItem } from '@/lib/db/types';

export default function CustomerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: customer } = useCustomer(id);
  const { data: tx } = useCustomerTransactions(id);
  const { data: items } = useInventory();

  if (!customer) return null;
  const itemLabel = (itemId: string) => items?.find((i: InventoryItem) => i.id === itemId)?.label ?? 'Item';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={customer.name} showBack />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={{ alignItems: 'center', gap: spacing.sm }}>
          <Avatar name={customer.name} size={56} />
          <Text style={styles.phone}>{customer.phone}</Text>
          {!!customer.idNote && <Text style={styles.note}>{customer.idNote}</Text>}
        </Card>

        <Text style={styles.sectionTitle}>Transaction history</Text>
        {!tx?.length ? (
          <EmptyState icon="receipt-outline" title="No transactions yet" />
        ) : (
          <View style={{ gap: spacing.sm }}>
            {(tx as any[]).map((t) => (
              <Card key={t.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.txType}>{t.type.toUpperCase()} · {itemLabel(t.item_id)}</Text>
                  <Badge label={t.status} status={t.status} />
                </View>
                <Text style={styles.txMeta}>{formatDateTime(t.created_at)}</Text>
                {t.amount_ngn > 0 && <Text style={styles.txAmount}>{formatNgn(t.amount_ngn)}</Text>}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  phone: { color: colors.textSecondary, fontSize: 14 },
  note: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  sectionTitle: { color: colors.textPrimary, fontWeight: '700', fontSize: 15 },
  txType: { color: colors.textPrimary, fontWeight: '700', fontSize: 13 },
  txMeta: { color: colors.textMuted, fontSize: 11, marginTop: 6 },
  txAmount: { color: colors.gold, fontWeight: '700', fontSize: 13, marginTop: 6 },
});
