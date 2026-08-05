import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '@/constants/theme';

export function ListRow({
  title,
  subtitle,
  right,
  onPress,
  leftIcon,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  leftIcon?: keyof typeof Ionicons.glyphMap;
}) {
  const content = (
    <View style={styles.row}>
      {leftIcon ? (
        <View style={styles.iconWrap}>
          <Ionicons name={leftIcon} size={14} color={colors.textOnInk} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {right}
      {onPress ? <Ionicons name="chevron-forward" size={14} color={colors.textMuted} /> : null}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.6 }}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  iconWrap: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
  subtitle: { color: colors.textMuted, fontSize: 11, marginTop: 1 },
});
