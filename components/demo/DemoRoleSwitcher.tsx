import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { colors, radius, roleLabels, shadow, spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth/AuthContext';
import { useUsers } from '@/lib/hooks/useUsers';
import { useTour } from '@/lib/demo/TourContext';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import type { User } from '@/lib/db/types';

export function DemoRoleSwitcher() {
  const [open, setOpen] = useState(false);
  const { user, switchDemoRole } = useAuth();
  const { data: users } = useUsers();
  const tour = useTour();

  const onPick = async (u: User) => {
    setOpen(false);
    if (u.id === user?.id) return;
    Haptics.selectionAsync().catch(() => {});
    await switchDemoRole(u.id);
  };

  const onStartTour = () => {
    setOpen(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    tour.start();
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={styles.fab}
        hitSlop={8}
      >
        <Ionicons name="people-circle-outline" size={20} color={colors.textOnInk} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.sheetTitle}>Demo controls</Text>
            <Text style={styles.sheetSubtitle}>Presentation shortcuts — not part of the real login flow.</Text>

            <Pressable style={styles.tourRow} onPress={onStartTour}>
              <Ionicons name="sparkles-outline" size={18} color={colors.gold} />
              <Text style={styles.tourText}>Start guided tour</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>

            <Text style={styles.label}>Switch role instantly</Text>
            {users?.map((u: User) => (
              <Pressable key={u.id} style={styles.userRow} onPress={() => onPick(u)}>
                <Avatar name={u.name} size={32} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.userName}>{u.name}</Text>
                  <Text style={styles.userRole}>{roleLabels[u.role]}</Text>
                </View>
                {u.id === user?.id ? <Badge label="Current" tone="gold" /> : null}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.md,
    bottom: 96,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.raised,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(21,19,15,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.xs },
  sheetTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  sheetSubtitle: { color: colors.textMuted, fontSize: 11.5, marginBottom: spacing.sm },
  tourRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  tourText: { flex: 1, color: colors.textPrimary, fontWeight: '700', fontSize: 13.5 },
  label: { color: colors.textSecondary, fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 4 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  userName: { color: colors.textPrimary, fontSize: 13.5, fontWeight: '600' },
  userRole: { color: colors.textMuted, fontSize: 11.5, marginTop: 1 },
});
