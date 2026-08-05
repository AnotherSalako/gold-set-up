import { FlatList, StyleSheet, Text, View } from 'react-native';
import { colors, roleLabels, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useSetUserStatus, useUsers } from '@/lib/hooks/useUsers';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function Admin() {
  const { user } = useAuth();
  const { data: users, isLoading } = useUsers();
  const setStatus = useSetUserStatus();

  if (user?.role !== 'owner') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScreenHeader title="Admin" showBack />
        <Text style={styles.denied}>Only the owner can manage staff accounts.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Admin" subtitle="Manage staff accounts and access" showBack />
      <FlatList
        data={users ?? []}
        keyExtractor={(u) => u.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        renderItem={({ item: u }) => (
          <Card style={{ gap: spacing.md }}>
            <View style={styles.row}>
              <Avatar name={u.name} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{u.name}</Text>
                <Text style={styles.phone}>{u.phone}</Text>
              </View>
              <Badge label={roleLabels[u.role]} tone="gold" />
            </View>
            <View style={styles.row}>
              <Badge label={u.status} status={u.status} />
              {u.id !== user.id && (
                <View style={{ flex: 1 }}>
                  <Button
                    label={u.status === 'active' ? 'Disable account' : 'Re-enable account'}
                    variant={u.status === 'active' ? 'danger' : 'secondary'}
                    onPress={() => setStatus.mutate({ userId: u.id, status: u.status === 'active' ? 'disabled' : 'active' })}
                    loading={setStatus.isPending}
                  />
                </View>
              )}
            </View>
          </Card>
        )}
        ListFooterComponent={!isLoading ? <Text style={styles.footer}>Disabling an account revokes access immediately but keeps their full history intact — accounts are never deleted.</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  denied: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xxl, paddingHorizontal: spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  phone: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  footer: { color: colors.textMuted, fontSize: 11, textAlign: 'center', paddingTop: spacing.md, lineHeight: 16 },
});
