import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '@/constants/theme';
import { useAuditLog } from '@/lib/hooks/useAudit';
import { formatDateTime } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Chip } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';

const ENTITY_FILTERS = [
  { key: undefined, label: 'All' },
  { key: 'transaction', label: 'Transactions' },
  { key: 'inventory_item', label: 'Inventory' },
  { key: 'user', label: 'Users' },
  { key: 'session', label: 'Sessions' },
  { key: 'customer', label: 'Customers' },
];

function diffSummary(beforeJson: string | null, afterJson: string | null): string | null {
  if (!beforeJson || !afterJson) return null;
  try {
    const before = JSON.parse(beforeJson);
    const after = JSON.parse(afterJson);
    const changes: string[] = [];
    for (const key of Object.keys(after)) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key]) && typeof after[key] !== 'object') {
        changes.push(`${key}: ${before[key]} → ${after[key]}`);
      }
    }
    return changes.slice(0, 3).join('  ·  ') || null;
  } catch {
    return null;
  }
}

export default function AuditTrail() {
  const [entityType, setEntityType] = useState<string | undefined>(undefined);
  const { data: entries, isLoading } = useAuditLog({ entityType, limit: 300 });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Audit trail" subtitle="Append-only record — nothing here can be edited or deleted" showBack />
      <View style={styles.chipRow}>
        {ENTITY_FILTERS.map((f) => (
          <Chip key={f.label} label={f.label} active={entityType === f.key} onPress={() => setEntityType(f.key)} />
        ))}
      </View>
      <FlatList
        data={entries ?? []}
        keyExtractor={(e) => e.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm }}
        ListEmptyComponent={!isLoading ? <EmptyState icon="shield-checkmark-outline" title="No records for this filter" /> : null}
        renderItem={({ item: e }) => {
          const diff = diffSummary(e.beforeJson, e.afterJson);
          return (
            <Card style={{ gap: 4 }}>
              <View style={styles.row}>
                <View style={styles.actionWrap}>
                  <Ionicons name="ellipse" size={6} color={colors.gold} />
                  <Text style={styles.action}>{e.action.replace(/_/g, ' ')}</Text>
                </View>
                <Text style={styles.time}>{formatDateTime(e.createdAt)}</Text>
              </View>
              <Text style={styles.meta}>
                {e.actorName} ({e.actorRole}) on {e.entityType.replace('_', ' ')} · {e.deviceName}
              </Text>
              {diff ? <Text style={styles.diff}>{diff}</Text> : null}
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, flexWrap: 'wrap' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actionWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  action: { color: colors.textPrimary, fontWeight: '700', fontSize: 13, textTransform: 'capitalize' },
  time: { color: colors.textMuted, fontSize: 11 },
  meta: { color: colors.textSecondary, fontSize: 12 },
  diff: { color: colors.gold, fontSize: 11, marginTop: 2, fontVariant: ['tabular-nums'] },
});
