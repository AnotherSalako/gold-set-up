import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/theme';
import { useAuditLog } from '@/lib/hooks/useAudit';
import { useUsers } from '@/lib/hooks/useUsers';
import { formatDateTime } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Chip } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Ionicons } from '@expo/vector-icons';

export default function ActivityLog() {
  const { data: users } = useUsers();
  const [actorId, setActorId] = useState<string | null>(null);
  const { data: entries, isLoading } = useAuditLog({ actorId: actorId ?? undefined, limit: 300 });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Activity log" subtitle="Who did what, when, and from which device" showBack />
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={[{ id: null, name: 'Everyone' }, ...(users ?? [])]}
        keyExtractor={(u: any) => u.id ?? 'all'}
        style={{ height: 44, marginTop: spacing.xs, marginBottom: spacing.md }}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
        renderItem={({ item }: { item: any }) => (
          <Chip label={item.name} active={actorId === item.id} onPress={() => setActorId(item.id)} />
        )}
      />
      <FlatList
        data={entries ?? []}
        keyExtractor={(e) => e.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.sm }}
        ListEmptyComponent={!isLoading ? <EmptyState icon="pulse-outline" title="No activity recorded" /> : null}
        renderItem={({ item: e }) => (
          <Card style={{ gap: 4 }}>
            <View style={styles.row}>
              <Text style={styles.actor}>{e.actorName}</Text>
              <Text style={styles.role}>{e.actorRole}</Text>
            </View>
            <Text style={styles.action}>{e.action.replace(/_/g, ' ')}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="phone-portrait-outline" size={12} color={colors.textMuted} />
              <Text style={styles.meta}>{e.deviceName}</Text>
              <Text style={styles.metaDot}>·</Text>
              <Text style={styles.meta}>{formatDateTime(e.createdAt)}</Text>
            </View>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actor: { color: colors.textPrimary, fontWeight: '700', fontSize: 13 },
  role: { color: colors.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4 },
  action: { color: colors.textSecondary, fontSize: 13, textTransform: 'capitalize' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  meta: { color: colors.textMuted, fontSize: 11 },
  metaDot: { color: colors.textMuted, fontSize: 11 },
});
