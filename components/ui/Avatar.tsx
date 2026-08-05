import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/constants/theme';

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.text, { fontSize: size * 0.38 }]}>{initials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.gold + '55', borderRadius: radius.pill },
  text: { color: colors.gold, fontWeight: '700' },
});
