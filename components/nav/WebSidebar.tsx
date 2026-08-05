import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { colors, radius, roleLabels, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { Avatar } from '@/components/ui/Avatar';

const NAV_ITEMS: { href: string; label: string; icon: keyof typeof Ionicons.glyphMap; match: string }[] = [
  { href: '/(app)/(tabs)/', label: 'Dashboard', icon: 'speedometer-outline', match: '/' },
  { href: '/(app)/(tabs)/inventory', label: 'Inventory', icon: 'cube-outline', match: '/inventory' },
  { href: '/(app)/(tabs)/transactions', label: 'Deals', icon: 'swap-horizontal-outline', match: '/transactions' },
  { href: '/(app)/(tabs)/customers', label: 'Customers', icon: 'people-outline', match: '/customers' },
  { href: '/(app)/(tabs)/more', label: 'More', icon: 'menu-outline', match: '/more' },
];

/**
 * Left sidebar navigation used only on web — native keeps the bottom
 * Tabs bar, which is the correct pattern for a phone. Same routes, same
 * screens; this is purely the web chrome around them.
 */
export function WebSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <View style={styles.sidebar}>
      <View style={styles.brand}>
        <View style={styles.brandMark}>
          <Ionicons name="diamond" size={16} color={colors.gold} />
        </View>
        <Text style={styles.brandText}>Adunni Gold</Text>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {NAV_ITEMS.map((item) => {
          const active = item.match === '/' ? pathname === '/' : pathname.startsWith(item.match);
          return (
            <Pressable
              key={item.href}
              onPress={() => router.push(item.href as any)}
              style={[styles.navRow, active && styles.navRowActive]}
            >
              <Ionicons name={item.icon} size={16} color={active ? colors.textOnInk : colors.textSecondary} />
              <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable style={styles.userRow} onPress={logout}>
        <Avatar name={user?.name ?? '?'} size={30} />
        <View style={{ flex: 1 }}>
          <Text style={styles.userName} numberOfLines={1}>{user?.name}</Text>
          <Text style={styles.userRole}>{roleLabels[user?.role ?? ''] ?? ''}</Text>
        </View>
        <Ionicons name="log-out-outline" size={16} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 208,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    backgroundColor: colors.surface,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.sm, marginBottom: spacing.lg },
  brandMark: { width: 26, height: 26, borderRadius: 8, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  brandText: { color: colors.textPrimary, fontWeight: '700', fontSize: 13.5 },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 9, paddingHorizontal: spacing.sm, borderRadius: radius.sm, marginBottom: 2 },
  navRowActive: { backgroundColor: colors.ink },
  navLabel: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '600' },
  navLabelActive: { color: colors.textOnInk },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingTop: spacing.md, paddingHorizontal: spacing.sm, borderTopWidth: 1, borderTopColor: colors.borderSubtle },
  userName: { color: colors.textPrimary, fontSize: 12, fontWeight: '600' },
  userRole: { color: colors.textMuted, fontSize: 10.5 },
});
