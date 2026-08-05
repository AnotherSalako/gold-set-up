import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { colors, radius, shadow, spacing } from '@/constants/theme';
import { useTour } from '@/lib/demo/TourContext';
import { Button } from '@/components/ui/Button';

export function TourOverlay() {
  const { active, currentStep, stepIndex, stepCount, next, skip } = useTour();

  if (!active || !currentStep) return null;
  const isLast = stepIndex === stepCount - 1;

  return (
    <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOutDown.duration(150)} style={styles.wrap} pointerEvents="box-none">
      <SafeAreaView edges={['bottom']} style={styles.safe}>
        <View style={styles.card}>
          <View style={styles.dots}>
            {Array.from({ length: stepCount }).map((_, i) => (
              <View key={i} style={[styles.dot, i === stepIndex && styles.dotActive]} />
            ))}
          </View>
          <Text style={styles.title}>{currentStep.title}</Text>
          <Text style={styles.body}>{currentStep.body}</Text>
          <View style={styles.actions}>
            <Button label="Skip tour" variant="ghost" fullWidth={false} onPress={skip} />
            <View style={{ flex: 1 }}>
              <Button label={isLast ? 'Done' : 'Next'} onPress={next} />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  safe: { paddingHorizontal: spacing.md },
  card: {
    backgroundColor: colors.ink,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    ...shadow.raised,
  },
  dots: { flexDirection: 'row', gap: 5, marginBottom: spacing.sm },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(245,244,241,0.25)' },
  dotActive: { backgroundColor: colors.gold, width: 14 },
  title: { color: colors.textOnInk, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  body: { color: colors.textOnInkMuted, fontSize: 12.5, lineHeight: 18 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
});
