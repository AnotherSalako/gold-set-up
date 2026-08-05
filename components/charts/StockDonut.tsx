import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { categorical, colors, spacing } from '@/constants/theme';
import { formatGrams } from '@/lib/format';
import type { StockByType } from '@/lib/db/repos/dashboard';

const SIZE = 96;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 4; // px of arc length left as a surface-color gap between segments

const TYPE_LABEL: Record<string, string> = { bar: 'Bars', dust: 'Dust', jewelry: 'Jewelry', consignment: 'Consignment' };

export function StockDonut({ data }: { data: StockByType[] }) {
  const totalG = data.reduce((sum, d) => sum + d.grams, 0);
  let cumulative = 0;

  return (
    <View style={styles.row}>
      <View style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke={colors.chartTrack} strokeWidth={STROKE} fill="none" />
          {data.map((d) => {
            const segmentLen = d.pct * CIRCUMFERENCE;
            const dash = Math.max(segmentLen - GAP, 0);
            const el = (
              <Circle
                key={d.type}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                stroke={(categorical as Record<string, string>)[d.type] ?? colors.textMuted}
                strokeWidth={STROKE}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                strokeDashoffset={-cumulative}
                rotation={-90}
                origin={[SIZE / 2, SIZE / 2]}
              />
            );
            cumulative += segmentLen;
            return el;
          })}
        </Svg>
        <View style={styles.center} pointerEvents="none">
          <Text style={styles.totalValue}>{formatGrams(totalG).replace(' g', '')}</Text>
          <Text style={styles.totalUnit}>grams</Text>
        </View>
      </View>
      <View style={styles.legend}>
        {data.map((d) => (
          <View key={d.type} style={styles.legendRow}>
            <View style={[styles.swatch, { backgroundColor: (categorical as Record<string, string>)[d.type] ?? colors.textMuted }]} />
            <Text style={styles.legendLabel} numberOfLines={1}>{TYPE_LABEL[d.type] ?? d.type}</Text>
            <Text style={styles.legendValue}>{Math.round(d.pct * 100)}%</Text>
          </View>
        ))}
        {!data.length && <Text style={styles.empty}>No stock on hand yet.</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  totalValue: { color: colors.textPrimary, fontSize: 14, fontWeight: '700' },
  totalUnit: { color: colors.textMuted, fontSize: 9, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },
  legend: { flex: 1, gap: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 7, height: 7, borderRadius: 2 },
  legendLabel: { flex: 1, color: colors.textSecondary, fontSize: 11, fontWeight: '600' },
  legendValue: { color: colors.textPrimary, fontSize: 11, fontWeight: '700' },
  empty: { color: colors.textMuted, fontSize: 11 },
});
