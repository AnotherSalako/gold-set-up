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
import { colors } from '@/constants/theme';

/** Brief branded veil shown right after a successful login, before the app is revealed. */
export function LoginTransition({ onDone }: { onDone: () => void }) {
  const opacity = useSharedValue(1);
  const scale = useSharedValue(0.85);

  useEffect(() => {
    scale.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.back(1.4)) });
    opacity.value = withDelay(
      520,
      withTiming(0, { duration: 260 }, (finished) => {
        if (finished) runOnJS(onDone)();
      })
    );
  }, []);

  const veilStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const markStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.veil, veilStyle]} pointerEvents="none">
      <Animated.View style={[styles.mark, markStyle]}>
        <Ionicons name="diamond" size={28} color={colors.gold} />
      </Animated.View>
      <Text style={styles.text}>Welcome back</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  veil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    zIndex: 200,
  },
  mark: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 1,
    borderColor: colors.gold + '55',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: colors.textOnInk, fontSize: 13, fontWeight: '600', letterSpacing: 0.3 },
});
