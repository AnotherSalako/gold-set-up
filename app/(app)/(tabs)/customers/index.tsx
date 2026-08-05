import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useCustomers } from '@/lib/hooks/useCustomers';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';

export default function CustomersList() {
  const { user } = useAuth();
  const { data: customers, isLoading } = useCustomers();
  const canWrite = user?.role !== 'auditor';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title="Customers"
        subtitle={isLoading ? undefined : `${customers?.length ?? 0} contacts`}
        right={
          canWrite ? (
            <Pressable onPress={() => router.push('/(app)/(tabs)/customers/new')} style={styles.addBtn} hitSlop={8}>
              <Ionicons name="add" size={22} color={colors.bg} />
            </Pressable>
          ) : undefined
        }
      />
      <FlatList
        data={customers ?? []}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        ListEmptyComponent={!isLoading ? <EmptyState icon="people-outline" title="No customers yet" /> : null}
        renderItem={({ item: c }) => (
          <Card onPress={() => router.push(`/(app)/(tabs)/customers/${c.id}`)}>
            <View style={styles.row}>
              <Avatar name={c.name} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{c.name}</Text>
                <Text style={styles.phone}>{c.phone}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </View>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  addBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  phone: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
});
