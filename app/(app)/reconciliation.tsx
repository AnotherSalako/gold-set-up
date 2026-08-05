import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';
import { useReconciliation } from '@/lib/hooks/useDashboard';
import { formatGrams, formatNgn } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function Reconciliation() {
  const { data } = useReconciliation();
  const [counted, setCounted] = useState<Record<string, string>>({});

  const rows = useMemo(
    () => (data?.stockByType as any[])?.map((r) => ({ type: r.type, expected: r.g })) ?? [],
    [data]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Reconciliation" subtitle="Compare recorded stock and cash against a physical count" showBack />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={{ gap: spacing.md }}>
          <Text style={styles.sectionTitle}>Cash position (system)</Text>
          <Text style={styles.cashValue}>{formatNgn(data?.systemCashPosition ?? 0)}</Text>
          <Text style={styles.hint}>{data?.completedTransactionCount ?? 0} completed transactions contribute to this figure.</Text>
        </Card>

        <Text style={styles.sectionTitle}>Stock by type — recorded vs. counted</Text>
        <View style={{ gap: spacing.sm }}>
          {rows.map((r) => {
            const countedVal = parseFloat(counted[r.type] || '');
            const hasCount = !Number.isNaN(countedVal);
            const variance = hasCount ? countedVal - r.expected : null;
            const balanced = variance !== null && Math.abs(variance) < 0.05;
            return (
              <Card key={r.type} style={{ gap: spacing.sm }}>
                <View style={styles.row}>
                  <Text style={styles.typeLabel}>{r.type}</Text>
                  <Text style={styles.expected}>{formatGrams(r.expected)} recorded</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Enter counted weight (g)"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                  value={counted[r.type] ?? ''}
                  onChangeText={(v) => setCounted((c) => ({ ...c, [r.type]: v }))}
                />
                {variance !== null && (
                  <View style={styles.row}>
                    <Text style={styles.varianceLabel}>Variance</Text>
                    <Badge
                      label={balanced ? 'Balanced' : `${variance > 0 ? '+' : ''}${variance.toFixed(1)}g`}
                      status={balanced ? 'completed' : 'rejected'}
                    />
                  </View>
                )}
              </Card>
            );
          })}
        </View>

        <Text style={styles.disclaimer}>
          This is a manual comparison tool — enter what you physically count and review any variance yourself.
          It does not auto-detect discrepancies beyond simple arithmetic.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { color: colors.textPrimary, fontWeight: '700', fontSize: 15 },
  cashValue: { color: colors.gold, fontWeight: '700', fontSize: 26 },
  hint: { color: colors.textMuted, fontSize: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  typeLabel: { color: colors.textPrimary, fontWeight: '700', fontSize: 13, textTransform: 'capitalize' },
  expected: { color: colors.textMuted, fontSize: 12 },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: 14,
  },
  varianceLabel: { color: colors.textMuted, fontSize: 12 },
  disclaimer: { color: colors.textMuted, fontSize: 11, textAlign: 'center', lineHeight: 16 },
});
