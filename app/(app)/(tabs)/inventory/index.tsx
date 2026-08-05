import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useInventory } from '@/lib/hooks/useInventory';
import { formatGrams, formatNgn } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Chip } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import type { InventoryType } from '@/lib/db/types';

const TYPE_FILTERS: { key: InventoryType | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'bar', label: 'Bars' },
  { key: 'dust', label: 'Dust' },
  { key: 'jewelry', label: 'Jewelry' },
  { key: 'consignment', label: 'Consignment' },
];

export default function InventoryList() {
  const { user } = useAuth();
  const [typeFilter, setTypeFilter] = useState<InventoryType | 'all'>('all');
  const { data: items, isLoading } = useInventory(typeFilter === 'all' ? undefined : { type: typeFilter });
  const canWrite = user?.role !== 'auditor';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title="Inventory"
        subtitle={isLoading ? undefined : `${items?.length ?? 0} items`}
        right={
          canWrite ? (
            <Pressable onPress={() => router.push('/(app)/(tabs)/inventory/new')} style={styles.addBtn} hitSlop={8}>
              <Ionicons name="add" size={22} color={colors.bg} />
            </Pressable>
          ) : undefined
        }
      />
      <View style={styles.chipRow}>
        {TYPE_FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} active={typeFilter === f.key} onPress={() => setTypeFilter(f.key)} />
        ))}
      </View>
      <FlatList
        data={items ?? []}
        keyExtractor={(it) => it.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        ListEmptyComponent={!isLoading ? <EmptyState icon="cube-outline" title="No items in this category" /> : null}
        renderItem={({ item }) => (
          <Card onPress={() => router.push(`/(app)/(tabs)/inventory/${item.id}`)}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{item.label}</Text>
                <Text style={styles.meta}>{item.purity} · {formatGrams(item.weightG)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={styles.value}>{formatNgn(item.valueNgn)}</Text>
                <Badge label={item.status.replace('_', ' ')} status={item.status} />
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
  label: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  meta: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  value: { color: colors.gold, fontWeight: '700', fontSize: 13 },
});
