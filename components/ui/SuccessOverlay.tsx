import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { colors, radius, spacing } from '@/constants/theme';
import { useSuccessMessageInternal } from '@/lib/feedback/SuccessContext';

const VISIBLE_MS = 1300;

export function SuccessOverlay() {
  const { message, show } = useSuccessMessageInternal();
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (!message) return;
    scale.value = 0.7;
    opacity.value = 0;
    scale.value = withSequence(
      withTiming(1.06, { duration: 260, easing: Easing.out(Easing.back(1.8)) }),
      withTiming(1, { duration: 120, easing: Easing.out(Easing.quad) })
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 180 }),
      withDelay(VISIBLE_MS - 360, withTiming(0, { duration: 220 }, (finished) => {
        if (finished) runOnJS(show)('');
      }))
    );
  }, [message]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  if (!message) return null;

  return (
    <Animated.View style={[styles.wrap, style]} pointerEvents="none">
      <Animated.View style={styles.card}>
        <Animated.View style={styles.iconRing}>
          <Ionicons name="checkmark" size={28} color={colors.bg} />
        </Animated.View>
        <Text style={styles.text}>{message}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  card: {
    backgroundColor: colors.ink,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
    maxWidth: 260,
  },
  iconRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: colors.textOnInk,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
