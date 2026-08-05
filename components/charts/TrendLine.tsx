import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { colors, spacing } from '@/constants/theme';
import { formatNgn } from '@/lib/format';
import type { TrendPoint } from '@/lib/db/repos/dashboard';

const VIEW_W = 300;
const VIEW_H = 78;
const PAD_TOP = 10;
const PAD_BOTTOM = 16;

export function TrendLine({ data }: { data: TrendPoint[] }) {
  if (!data.length) return null;

  const values = data.map((d) => d.totalNgn);
  const max = Math.max(...values, 1);
  const plotH = VIEW_H - PAD_TOP - PAD_BOTTOM;
  const stepX = data.length > 1 ? VIEW_W / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: i * stepX,
    y: PAD_TOP + plotH - (d.totalNgn / max) * plotH,
    value: d.totalNgn,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)},${VIEW_H - PAD_BOTTOM} L ${points[0].x.toFixed(1)},${VIEW_H - PAD_BOTTOM} Z`;

  const last = points[points.length - 1];
  const total = values.reduce((a, b) => a + b, 0);

  return (
    <View>
      <Svg width="100%" height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none">
        <Line x1={0} y1={VIEW_H - PAD_BOTTOM} x2={VIEW_W} y2={VIEW_H - PAD_BOTTOM} stroke={colors.chartTrackOnInk} strokeWidth={1} />
        <Path d={areaPath} fill={colors.gold} fillOpacity={0.22} stroke="none" />
        <Path d={linePath} fill="none" stroke={colors.gold} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        <Circle cx={last.x} cy={last.y} r={4} fill={colors.gold} stroke={colors.ink} strokeWidth={2} />
      </Svg>
      <View style={styles.footer}>
        <Text style={styles.muted}>{data[0].date.slice(5)} – {data[data.length - 1].date.slice(5)}</Text>
        <Text style={styles.totalValue}>{formatNgn(total)} total</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
  muted: { color: colors.textOnInkMuted, fontSize: 11 },
  totalValue: { color: colors.gold, fontSize: 12, fontWeight: '700' },
});
