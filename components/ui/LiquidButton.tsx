import { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, shadow } from '@/constants/theme';

type Variant = 'ink' | 'gold';

/**
 * A frosted-glass pill button reserved for the app's premium, once-a-screen
 * moments (signing in, starting a deal) — not a general-purpose Button
 * replacement. Layers a blur, a glossy top-to-bottom sheen, and light/dark
 * "rim" edges to fake the inset-shadow glass look, since React Native has
 * no inset box-shadow or SVG displacement filters to lean on directly.
 */
export function LiquidButton({
  label,
  onPress,
  variant = 'ink',
  disabled,
  loading,
  fullWidth = true,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const isDisabled = disabled || loading;
  const palette = variant === 'gold' ? GOLD : INK;

  const onPressIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  };
  const onPressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  };

  return (
    <Animated.View
      style={[
        fullWidth && styles.fullWidth,
        shadow.raised,
        { borderRadius: radius.pill, transform: [{ scale }] },
        isDisabled && styles.disabled,
      ]}
    >
      <Pressable onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut} disabled={isDisabled} style={styles.pressable}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.base }]} />
        <BlurView intensity={35} tint={palette.tint} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={palette.sheen} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        <View style={[styles.rim, { borderColor: palette.rimTop, borderBottomWidth: 0, top: 0 }]} />
        <View style={[styles.rim, { borderColor: palette.rimBottom, borderTopWidth: 0, bottom: 0 }]} />

        <View style={styles.content}>
          {loading ? <ActivityIndicator color={palette.text} /> : <Text style={[styles.label, { color: palette.text }]}>{label}</Text>}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const INK = {
  base: colors.ink,
  tint: 'dark' as const,
  sheen: ['rgba(255,255,255,0.16)', 'rgba(255,255,255,0)'] as const,
  rimTop: 'rgba(255,255,255,0.30)',
  rimBottom: 'rgba(0,0,0,0.45)',
  text: colors.textOnInk,
};

const GOLD = {
  base: colors.gold,
  tint: 'light' as const,
  sheen: ['rgba(255,255,255,0.38)', 'rgba(255,255,255,0)'] as const,
  rimTop: 'rgba(255,255,255,0.55)',
  rimBottom: 'rgba(0,0,0,0.22)',
  text: colors.textPrimary,
};

const styles = StyleSheet.create({
  fullWidth: { alignSelf: 'stretch' },
  disabled: { opacity: 0.45 },
  pressable: {
    borderRadius: radius.pill,
    overflow: 'hidden',
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rim: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: '50%',
    borderWidth: 1,
    borderRadius: radius.pill,
  },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
});
