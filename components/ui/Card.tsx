import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { colors, radius, shadow, spacing } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({
  children,
  style,
  onPress,
  tone = 'surface',
  accent,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  /** 'ink' is the dark signature panel used for the app's one bold moment per screen.
   *  'glass' is the same dark panel with the LiquidButton frosted-glass treatment
   *  (sheen + rim edges). 'clear' is that same treatment on a light, see-through
   *  surface instead of ink — no dark fill, just blur + sheen + rim. */
  tone?: 'surface' | 'ink' | 'glass' | 'clear';
  /** Optional colored left rule for cards that need to read as urgent/flagged. */
  accent?: string;
}) {
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const isDark = tone === 'ink' || tone === 'glass';
  const isGlass = tone === 'glass' || tone === 'clear';

  const content = (
    <>
      <BlurView intensity={isDark ? 55 : tone === 'clear' ? 30 : 40} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, isDark ? styles.inkTint : tone === 'clear' ? styles.clearTint : styles.surfaceTint]} />
      {isGlass && (
        <>
          <LinearGradient
            colors={isDark ? ['rgba(255,255,255,0.14)', 'rgba(255,255,255,0)'] : ['rgba(255,255,255,0.5)', 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View pointerEvents="none" style={[styles.rim, { borderColor: isDark ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.7)', borderBottomWidth: 0, top: 0 }]} />
          <View pointerEvents="none" style={[styles.rim, { borderColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(21,19,15,0.12)', borderTopWidth: 0, bottom: 0 }]} />
        </>
      )}
      {accent ? <View style={[styles.accentBar, { backgroundColor: accent }]} /> : null}
      <View pointerEvents="none" style={[styles.hairline, isDark && styles.hairlineOnInk]} />
      {children}
    </>
  );

  if (!onPress) {
    return <View style={[styles.outer, shadow.card, style]}>{content}</View>;
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { scale.value = withTiming(0.97, { duration: 100, easing: Easing.out(Easing.quad) }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: 150, easing: Easing.out(Easing.quad) }); }}
      style={[styles.outer, shadow.card, style, pressStyle]}
    >
      {content}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    padding: spacing.sm,
  },
  surfaceTint: { backgroundColor: 'rgba(255,255,255,0.62)' },
  clearTint: { backgroundColor: 'rgba(255,255,255,0.22)' },
  inkTint: { backgroundColor: 'rgba(21,19,15,0.78)' },
  accentBar: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 3 },
  hairline: { ...StyleSheet.absoluteFillObject, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  hairlineOnInk: { borderColor: 'rgba(245,244,241,0.08)' },
  rim: { position: 'absolute', left: 0, right: 0, height: '50%', borderWidth: 1, borderRadius: radius.lg },
});
