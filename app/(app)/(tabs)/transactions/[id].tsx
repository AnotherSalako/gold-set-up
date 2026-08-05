import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useApprovalForTransaction, useDecideApproval, useTransaction } from '@/lib/hooks/useTransactions';
import { useInventoryItem } from '@/lib/hooks/useInventory';
import { useCustomer } from '@/lib/hooks/useCustomers';
import { useUsers } from '@/lib/hooks/useUsers';
import { useSuccess } from '@/lib/feedback/SuccessContext';
import { formatDateTime, formatGrams, formatNgn } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { User } from '@/lib/db/types';

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { data: tx } = useTransaction(id);
  const { data: item } = useInventoryItem(tx?.itemId ?? '');
  const { data: customer } = useCustomer(tx?.counterpartyCustomerId ?? '');
  const { data: users } = useUsers();
  const { data: approval } = useApprovalForTransaction(tx?.status === 'pending' ? id : '');
  const decide = useDecideApproval();
  const { show: showSuccess } = useSuccess();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const userName = (uid: string | null) => (uid ? users?.find((u: User) => u.id === uid)?.name ?? 'Unknown' : '—');

  if (!tx) return null;

  const canDecide = Boolean(
    tx.status === 'pending' &&
      approval &&
      (user?.role === 'owner' || user?.role === 'manager') &&
      approval.requested_by !== user?.id
  );

  const onDecide = async (decision: 'approved' | 'rejected') => {
    setError(null);
    try {
      await decide.mutateAsync({ approvalId: approval!.id, decision, note });
      Haptics.notificationAsync(
        decision === 'approved' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning
      );
      showSuccess(decision === 'approved' ? 'Transaction approved' : 'Transaction rejected');
      router.back();
    } catch (e: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(e.message ?? 'Could not record your decision.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={`${tx.type[0].toUpperCase()}${tx.type.slice(1)} transaction`} showBack right={<Badge label={tx.status} status={tx.status} />} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={{ gap: spacing.md }}>
          <Row label="Item" value={item?.label ?? '—'} />
          <Row label="Weight" value={formatGrams(tx.weightG)} />
          {tx.amountNgn > 0 && <Row label="Amount" value={formatNgn(tx.amountNgn)} valueColor={colors.gold} />}
          <Row label="Payment method" value={tx.paymentMethod} />
          {customer && <Row label="Counterparty" value={customer.name} />}
          <Row label="Initiated by" value={userName(tx.initiatedBy)} />
          <Row label="Decided by" value={userName(tx.approvedBy)} />
          <Row label="Created" value={formatDateTime(tx.createdAt)} />
          {tx.decidedAt && <Row label="Decided" value={formatDateTime(tx.decidedAt)} />}
          {!!tx.note && <Row label="Note" value={tx.note} />}
        </Card>

        {canDecide && (
          <Card style={{ gap: spacing.md }} accent={colors.warning}>
            <Text style={styles.approveTitle}>This transaction needs your decision</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Optional note for the audit trail"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              multiline
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Button label="Reject" variant="danger" onPress={() => onDecide('rejected')} loading={decide.isPending} />
              </View>
              <View style={{ flex: 1 }}>
                <Button label="Approve" onPress={() => onDecide('approved')} loading={decide.isPending} />
              </View>
            </View>
          </Card>
        )}

        {tx.status === 'pending' && !canDecide && (
          <Text style={styles.waitingNote}>
            Waiting on approval from an owner or manager who did not initiate this request.
          </Text>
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
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  rowLabel: { color: colors.textMuted, fontSize: 13 },
  rowValue: { color: colors.textPrimary, fontSize: 13, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  approveTitle: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, color: colors.textPrimary, minHeight: 60, textAlignVertical: 'top' },
  error: { color: colors.danger, fontSize: 13 },
  waitingNote: { color: colors.textMuted, fontSize: 12, textAlign: 'center', fontStyle: 'italic' },
});
