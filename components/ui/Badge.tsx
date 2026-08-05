import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, statusColor } from '@/constants/theme';

export function Badge({ label, status, tone }: { label: string; status?: string; tone?: 'gold' }) {
  const color = tone === 'gold' ? colors.gold : status ? statusColor(status) : colors.textSecondary;
  return (
    <View style={[styles.wrap, { borderColor: color + '55', backgroundColor: color + '1F' }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
});
