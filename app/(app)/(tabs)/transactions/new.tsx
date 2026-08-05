import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useCreateTransaction } from '@/lib/hooks/useTransactions';
import { useInventory } from '@/lib/hooks/useInventory';
import { useCustomers } from '@/lib/hooks/useCustomers';
import { useUsers } from '@/lib/hooks/useUsers';
import { useSuccess } from '@/lib/feedback/SuccessContext';
import { APPROVAL_THRESHOLD_NGN } from '@/lib/db/types';
import { formatNgn } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import type { Customer, InventoryItem, TransactionType, User } from '@/lib/db/types';

const TYPES: TransactionType[] = ['buy', 'sell', 'transfer'];
const PAYMENT_METHODS = ['Cash', 'Bank transfer', 'POS', 'N/A'];

export default function NewTransaction() {
  const { user } = useAuth();
  const [type, setType] = useState<TransactionType>('buy');
  const [itemId, setItemId] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [transferToId, setTransferToId] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [weightG, setWeightG] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank transfer');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data: items } = useInventory(type === 'buy' ? undefined : { status: 'in_stock' });
  const { data: customers } = useCustomers();
  const { data: users } = useUsers();
  const create = useCreateTransaction();
  const { show: showSuccess } = useSuccess();

  const amountNum = parseFloat(amount || '0');
  const willNeedApproval = user?.role !== 'owner' && amountNum >= APPROVAL_THRESHOLD_NGN;

  const onSubmit = async () => {
    setError(null);
    if (!itemId || !weightG || (type !== 'transfer' && !amount)) {
      setError('Fill in the required fields.');
      return;
    }
    if (type === 'transfer' && !transferToId) {
      setError('Choose who this item is being transferred to.');
      return;
    }
    try {
      await create.mutateAsync({
        type,
        itemId,
        counterpartyCustomerId: type === 'transfer' ? null : customerId,
        transferToUserId: type === 'transfer' ? transferToId : null,
        amountNgn: type === 'transfer' ? 0 : amountNum,
        weightG: parseFloat(weightG),
        paymentMethod: type === 'transfer' ? 'N/A' : paymentMethod,
        note,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showSuccess(willNeedApproval ? 'Sent for approval' : 'Transaction recorded');
      router.back();
    } catch (e: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(e.message ?? 'Could not record this transaction.');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="New transaction" showBack />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        <Field label="Type">
          <View style={styles.chipRow}>
            {TYPES.map((t) => (
              <Chip key={t} label={t} active={type === t} onPress={() => { setType(t); setItemId(null); }} />
            ))}
          </View>
        </Field>

        <Field label="Item">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {items?.map((it: InventoryItem) => (
              <Chip key={it.id} label={it.label} active={itemId === it.id} onPress={() => setItemId(it.id)} />
            ))}
          </ScrollView>
        </Field>

        {type === 'transfer' ? (
          <Field label="Transfer custody to">
            <View style={styles.chipRow}>
              {users?.filter((u: User) => u.id !== user?.id && u.role !== 'auditor').map((u: User) => (
                <Chip key={u.id} label={u.name} active={transferToId === u.id} onPress={() => setTransferToId(u.id)} />
              ))}
            </View>
          </Field>
        ) : (
          <Field label="Customer (optional)">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {customers?.map((c: Customer) => (
                <Chip key={c.id} label={c.name} active={customerId === c.id} onPress={() => setCustomerId(customerId === c.id ? null : c.id)} />
              ))}
            </ScrollView>
          </Field>
        )}

        <Field label="Weight (grams)">
          <TextInput style={styles.input} value={weightG} onChangeText={setWeightG} keyboardType="decimal-pad" placeholder="0.0" placeholderTextColor={colors.textMuted} />
        </Field>

        {type !== 'transfer' && (
          <>
            <Field label="Amount (NGN)">
              <TextInput style={styles.input} value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="0" placeholderTextColor={colors.textMuted} />
            </Field>
            <Field label="Payment method">
              <View style={styles.chipRow}>
                {PAYMENT_METHODS.filter((m) => m !== 'N/A').map((m) => (
                  <Chip key={m} label={m} active={paymentMethod === m} onPress={() => setPaymentMethod(m)} />
                ))}
              </View>
            </Field>
          </>
        )}

        <Field label="Note (optional)">
          <TextInput style={[styles.input, { minHeight: 60, textAlignVertical: 'top' }]} value={note} onChangeText={setNote} multiline placeholder="Context for the record" placeholderTextColor={colors.textMuted} />
        </Field>

        {willNeedApproval && (
          <Text style={styles.approvalNote}>
            This amount is above {formatNgn(APPROVAL_THRESHOLD_NGN)} — it will be sent for owner or manager approval before it completes.
          </Text>
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={{ height: spacing.sm }} />
        <Button label="Record transaction" onPress={onSubmit} loading={create.isPending} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.4 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    color: colors.textPrimary,
    fontSize: 15,
  },
  chipRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  approvalNote: { color: colors.warning, fontSize: 12, backgroundColor: colors.warningSoft, padding: spacing.md, borderRadius: radius.md },
  error: { color: colors.danger, fontSize: 13 },
});
