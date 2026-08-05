import { Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { Card } from './Card';
import { AnimatedNumber } from './AnimatedNumber';

export function StatTile({
  label,
  value,
  numericValue,
  formatValue,
  sub,
  accent,
  icon,
}: {
  label: string;
  /** Static fallback text — used as-is when numericValue isn't provided (e.g. loading state '—'). */
  value: string;
  /** When provided with formatValue, the tile animates a count-up instead of rendering static text. */
  numericValue?: number;
  formatValue?: (n: number) => string;
  sub?: string;
  accent?: 'gold' | 'success' | 'warning' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const accentColor = accent ? { gold: colors.gold, success: colors.success, warning: colors.warning, danger: colors.danger }[accent] : colors.textPrimary;
  return (
    <Card style={styles.tile}>
      {icon ? (
        <View style={[styles.iconBadge, { backgroundColor: accentColor + '1F' }]}>
          <Ionicons name={icon} size={13} color={accentColor} />
        </View>
      ) : null}
      <Text style={styles.label}>{label}</Text>
      {numericValue !== undefined && formatValue ? (
        <AnimatedNumber value={numericValue} formatter={formatValue} style={[styles.value, { color: accentColor }]} numberOfLines={1} />
      ) : (
        <Text style={[styles.value, { color: accentColor }]} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
      )}
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, minWidth: Platform.OS === 'web' ? 190 : '46%', gap: 4 },
  iconBadge: { width: 24, height: 24, borderRadius: 7, alignItems: 'center', justifyContent: 'center', marginBottom: 1 },
  label: { color: colors.textSecondary, fontSize: 10.5, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },
  value: { color: colors.textPrimary, fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  sub: { color: colors.textMuted, fontSize: 10.5, fontWeight: '500' },
});
