import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '@/constants/theme';
import { useAlerts, useResolveAlert } from '@/lib/hooks/useAlerts';
import { useAuth } from '@/lib/auth/AuthContext';
import { formatDateTime } from '@/lib/format';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Chip } from '@/components/ui/Chip';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

const SEVERITY_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  high: 'alert-circle',
  medium: 'alert',
  low: 'information-circle-outline',
};
const SEVERITY_COLOR: Record<string, string> = { high: colors.danger, medium: colors.warning, low: colors.info };

export default function Alerts() {
  const { user } = useAuth();
  const [showResolved, setShowResolved] = useState(false);
  const { data: alerts, isLoading } = useAlerts({ resolved: showResolved });
  const resolve = useResolveAlert();
  const canResolve = user?.role !== 'auditor';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Alerts" subtitle="Unusual activity, low stock, and security events" showBack />
      <View style={styles.chipRow}>
        <Chip label="Active" active={!showResolved} onPress={() => setShowResolved(false)} />
        <Chip label="Resolved" active={showResolved} onPress={() => setShowResolved(true)} />
      </View>
      <FlatList
        data={alerts ?? []}
        keyExtractor={(a) => a.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm }}
        ListEmptyComponent={!isLoading ? <EmptyState icon="checkmark-circle-outline" title={showResolved ? 'No resolved alerts' : 'All clear'} /> : null}
        renderItem={({ item: a }) => (
          <Card style={{ gap: 6 }}>
            <View style={styles.row}>
              <View style={styles.titleWrap}>
                <Ionicons name={SEVERITY_ICON[a.severity]} size={18} color={SEVERITY_COLOR[a.severity]} />
                <Text style={styles.message}>{a.message}</Text>
              </View>
            </View>
            <Text style={styles.meta}>{formatDateTime(a.createdAt)}</Text>
            {!a.resolved && canResolve && (
              <Button label="Mark resolved" variant="secondary" onPress={() => resolve.mutate(a.id)} loading={resolve.isPending} />
            )}
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  titleWrap: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, flex: 1 },
  message: { color: colors.textPrimary, fontSize: 13, fontWeight: '600', flex: 1, lineHeight: 18 },
  meta: { color: colors.textMuted, fontSize: 11, marginLeft: 26 },
});
