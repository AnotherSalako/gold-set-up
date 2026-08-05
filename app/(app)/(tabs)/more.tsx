import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { colors, roleLabels, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { usePendingApprovals } from '@/lib/hooks/useTransactions';
import { useAlerts } from '@/lib/hooks/useAlerts';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ListRow } from '@/components/ui/ListRow';
import { Button } from '@/components/ui/Button';

export default function More() {
  const { user, deviceName, logout } = useAuth();
  const { data: pending } = usePendingApprovals();
  const { data: alerts } = useAlerts({ resolved: false });
  const canApprove = user?.role === 'owner' || user?.role === 'manager';
  const isOwner = user?.role === 'owner';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="More" />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Avatar name={user?.name ?? '?'} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{user?.name}</Text>
              <Text style={styles.phone}>{user?.phone}</Text>
            </View>
            <Badge label={roleLabels[user?.role ?? ''] ?? ''} tone="gold" />
          </View>
          <View style={styles.deviceRow}>
            <Text style={styles.deviceLabel}>This device</Text>
            <Text style={styles.deviceValue}>{deviceName}</Text>
          </View>
        </Card>

        <Card style={{ paddingVertical: 4, paddingHorizontal: 0 }}>
          {canApprove && (
            <Row title="Approvals" subtitle="Decide on pending high-value transactions" icon="checkmark-done-outline" badge={pending?.length} onPress={() => router.push('/(app)/approvals')} />
          )}
          <Row title="Activity log" subtitle="What every staff member has done, and when" icon="pulse-outline" onPress={() => router.push('/(app)/activity-log')} />
          <Row title="Audit trail" subtitle="Full, unalterable record of sensitive actions" icon="shield-checkmark-outline" onPress={() => router.push('/(app)/audit-trail')} />
          <Row title="Reconciliation" subtitle="Compare stock, cash, and recorded transactions" icon="calculator-outline" onPress={() => router.push('/(app)/reconciliation')} />
          <Row title="Alerts" subtitle="Unusual activity, low stock, security events" icon="warning-outline" badge={alerts?.length} onPress={() => router.push('/(app)/alerts')} last={!isOwner} />
          {isOwner && <Row title="Admin" subtitle="Manage staff accounts and access" icon="key-outline" onPress={() => router.push('/(app)/admin')} last />}
        </Card>

        <Button label="Sign out" variant="secondary" onPress={logout} />

        <Text style={styles.footer}>Adunni Gold Exchange · secure trading operations</Text>
      </ScrollView>
    </View>
  );
}

function Row({
  title, subtitle, icon, badge, onPress, last,
}: { title: string; subtitle: string; icon: any; badge?: number; onPress: () => void; last?: boolean }) {
  return (
    <View style={!last && styles.rowBorder}>
      <ListRow
        title={title}
        subtitle={subtitle}
        leftIcon={icon}
        onPress={onPress}
        right={badge ? <Badge label={String(badge)} status="pending" /> : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  name: { color: colors.textPrimary, fontWeight: '700', fontSize: 16 },
  phone: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  deviceRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderSubtle, marginTop: spacing.xs },
  deviceLabel: { color: colors.textMuted, fontSize: 11 },
  deviceValue: { color: colors.textSecondary, fontSize: 11, fontWeight: '600' },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.borderSubtle, paddingHorizontal: spacing.lg },
  footer: { color: colors.textMuted, fontSize: 11, textAlign: 'center' },
});
