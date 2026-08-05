import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import { colors, radius, spacing } from '@/constants/theme';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import type { SecurityScore } from '@/lib/db/repos/dashboard';

const SIZE = 92;
const STROKE = 9;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const BAND_COLOR: Record<SecurityScore['band'], string> = {
  good: colors.success,
  warning: colors.warning,
  critical: colors.danger,
};
const BAND_LABEL: Record<SecurityScore['band'], string> = {
  good: 'Secure',
  warning: 'Needs attention',
  critical: 'At risk',
};

export function SecurityMeter({ data }: { data: SecurityScore }) {
  const fillColor = BAND_COLOR[data.band];
  const progress = data.score / 100;
  const targetOffset = CIRCUMFERENCE * (1 - progress);
  const offset = useSharedValue(CIRCUMFERENCE); // starts fully unfilled, animates in on mount/update

  useEffect(() => {
    offset.value = withTiming(targetOffset, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [targetOffset, offset]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: offset.value,
  }));

  return (
    <View>
      <View style={styles.row}>
        <View style={{ width: SIZE, height: SIZE }}>
          <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke={colors.chartTrack} strokeWidth={STROKE} fill="none" />
            <AnimatedCircle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              stroke={fillColor}
              strokeWidth={STROKE}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              animatedProps={animatedProps}
              rotation={-90}
              origin={[SIZE / 2, SIZE / 2]}
            />
          </Svg>
          <View style={styles.center} pointerEvents="none">
            <AnimatedNumber value={data.score} formatter={(n) => String(Math.round(n))} style={[styles.score, { color: fillColor }]} />
            <Text style={styles.scoreOf}>/ 100</Text>
          </View>
        </View>
        <View style={styles.info}>
          <Text style={styles.eyebrow}>Security score</Text>
          <Text style={[styles.band, { color: fillColor }]}>{BAND_LABEL[data.band]}</Text>
          <Text style={styles.desc}>Weighted from open alerts and approvals waiting on a decision.</Text>
        </View>
      </View>

      <View style={styles.statRow}>
        <NestedStat icon="alert-circle-outline" value={data.unresolvedHigh} label="High" tone={colors.danger} />
        <NestedStat icon="warning-outline" value={data.unresolvedMedium} label="Medium" tone={colors.warning} />
        <NestedStat icon="time-outline" value={data.stalePendingApprovals} label="Stale >24h" tone={colors.textPrimary} />
      </View>
    </View>
  );
}

function NestedStat({
  icon,
  value,
  label,
  tone,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
  tone: string;
}) {
  return (
    <View style={styles.nestedBox}>
      <Ionicons name={icon} size={14} color={tone} />
      <AnimatedNumber value={value} formatter={(n) => String(Math.round(n))} style={styles.nestedValue} />
      <Text style={styles.nestedLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  score: { fontSize: 21, fontWeight: '700', letterSpacing: -0.5 },
  scoreOf: { color: colors.textMuted, fontSize: 9, fontWeight: '600', marginTop: -2 },
  info: { flex: 1, gap: 3 },
  eyebrow: { color: colors.textSecondary, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  band: { fontSize: 15, fontWeight: '700' },
  desc: { color: colors.textSecondary, fontSize: 11, lineHeight: 15 },
  statRow: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.md },
  nestedBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    paddingVertical: 6,
    paddingHorizontal: spacing.xs,
    gap: 1,
  },
  nestedValue: { color: colors.textPrimary, fontSize: 15, fontWeight: '700', marginTop: 2 },
  nestedLabel: { color: colors.textSecondary, fontSize: 9.5, fontWeight: '600' },
});
