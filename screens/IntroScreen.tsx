import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { LiquidButton } from '@/components/ui/LiquidButton';
import { DecorativeBackground } from '@/components/ui/DecorativeBackground';

const POINTS: { icon: keyof typeof Ionicons.glyphMap; text: string }[] = [
  { icon: 'shield-checkmark-outline', text: 'Nothing moves without a name, a device, and a timestamp attached' },
  { icon: 'people-outline', text: 'High-value transactions need a second person to approve them' },
  { icon: 'document-text-outline', text: 'A complete, unalterable audit trail — not a spreadsheet anyone can edit' },
];

export function IntroScreen({ onBegin }: { onBegin: () => void }) {
  return (
    <View style={styles.root}>
      <DecorativeBackground />
      <View style={styles.content}>
        <View style={styles.mark}>
          <Ionicons name="diamond" size={30} color={colors.gold} />
        </View>
        <Text style={styles.eyebrow}>Interactive product demo</Text>
        <Text style={styles.title}>Adunni Gold Exchange</Text>
        <Text style={styles.headline}>Every gram. Every transaction. Every person accountable.</Text>

        <View style={styles.points}>
          {POINTS.map((p) => (
            <View key={p.text} style={styles.pointRow}>
              <View style={styles.pointIcon}>
                <Ionicons name={p.icon} size={16} color={colors.gold} />
              </View>
              <Text style={styles.pointText}>{p.text}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <LiquidButton label="Begin demo" variant="gold" onPress={onBegin} />
        <Text style={styles.footerNote}>Tap through as an Owner, Manager, Staff member, or Auditor.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingTop: 88, paddingBottom: spacing.xl },
  content: { alignItems: 'center' },
  mark: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: colors.gold + '55', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  eyebrow: { color: colors.gold, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.sm },
  title: { ...typography.display, color: colors.textPrimary, fontSize: 26, textAlign: 'center' },
  headline: { color: colors.textSecondary, fontSize: 15, textAlign: 'center', lineHeight: 21, marginTop: spacing.sm, maxWidth: 320 },
  points: { marginTop: spacing.xl, gap: spacing.md, width: '100%' },
  pointRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md },
  pointIcon: { width: 30, height: 30, borderRadius: 9, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
  pointText: { flex: 1, color: colors.textPrimary, fontSize: 13, lineHeight: 18, fontWeight: '500' },
  footer: { gap: spacing.sm },
  footerNote: { color: colors.textMuted, fontSize: 11, textAlign: 'center' },
});
