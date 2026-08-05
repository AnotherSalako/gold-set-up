import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '@/constants/theme';

export function EmptyState({ icon = 'file-tray-outline', title, message }: { icon?: keyof typeof Ionicons.glyphMap; title: string; message?: string }) {
  return (
    <View style={styles.wrap}>
      <Ionicons name={icon} size={32} color={colors.textMuted} />
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl, gap: 6 },
  title: { color: colors.textSecondary, fontWeight: '700', fontSize: 15, marginTop: 4 },
  message: { color: colors.textMuted, fontSize: 13, textAlign: 'center' },
});
