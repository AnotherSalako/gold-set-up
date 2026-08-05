import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { colors, radius, spacing } from '@/constants/theme';
import { useCreateInventoryItem } from '@/lib/hooks/useInventory';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Chip } from '@/components/ui/Chip';
import { Button } from '@/components/ui/Button';
import type { InventoryType } from '@/lib/db/types';

const TYPES: InventoryType[] = ['bar', 'dust', 'jewelry', 'consignment'];

export default function NewInventoryItem() {
  const [type, setType] = useState<InventoryType>('bar');
  const [label, setLabel] = useState('');
  const [weightG, setWeightG] = useState('');
  const [purity, setPurity] = useState('');
  const [source, setSource] = useState('');
  const [valueNgn, setValueNgn] = useState('');
  const [error, setError] = useState<string | null>(null);
  const create = useCreateInventoryItem();

  const onSubmit = async () => {
    setError(null);
    if (!label || !weightG || !purity || !source || !valueNgn) {
      setError('Fill in every field before saving.');
      return;
    }
    try {
      await create.mutateAsync({
        type,
        label,
        weightG: parseFloat(weightG),
        purity,
        source,
        valueNgn: parseFloat(valueNgn),
      });
      router.back();
    } catch (e: any) {
      setError(e.message ?? 'Could not save this item.');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="Add inventory" showBack />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        <Field label="Type">
          <View style={styles.chipRow}>
            {TYPES.map((t) => (
              <Chip key={t} label={t} active={type === t} onPress={() => setType(t)} />
            ))}
          </View>
        </Field>
        <Field label="Label">
          <TextInput style={styles.input} value={label} onChangeText={setLabel} placeholder="e.g. GB-1006 · 200g Bar" placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="Weight (grams)">
          <TextInput style={styles.input} value={weightG} onChangeText={setWeightG} keyboardType="decimal-pad" placeholder="0.0" placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="Purity">
          <TextInput style={styles.input} value={purity} onChangeText={setPurity} placeholder="e.g. 24K / 999.9" placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="Source">
          <TextInput style={styles.input} value={source} onChangeText={setSource} placeholder="Supplier or origin" placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="Estimated value (NGN)">
          <TextInput style={styles.input} value={valueNgn} onChangeText={setValueNgn} keyboardType="numeric" placeholder="0" placeholderTextColor={colors.textMuted} />
        </Field>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={{ height: spacing.sm }} />
        <Button label="Save item" onPress={onSubmit} loading={create.isPending} />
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
  error: { color: colors.danger, fontSize: 13 },
});
