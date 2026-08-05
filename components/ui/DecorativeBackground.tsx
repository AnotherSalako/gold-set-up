import { StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';

/**
 * A textured backdrop for the glass cards to blur. This is load-bearing,
 * not decoration: BlurView has nothing to distort against a flat color,
 * so a "glass" card over a plain background just looks like a slightly
 * dimmed opaque card. These blobs give the blur something real to bend.
 */
export function DecorativeBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.blob, styles.blobA]} />
      <View style={[styles.blob, styles.blobB]} />
      <View style={[styles.blob, styles.blobC]} />
      <View style={[styles.blob, styles.blobD]} />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: { position: 'absolute', borderRadius: 999 },
  blobA: { width: 420, height: 420, top: -160, right: -140, backgroundColor: colors.gold, opacity: 0.28 },
  blobB: { width: 360, height: 360, bottom: 60, left: -170, backgroundColor: colors.ink, opacity: 0.14 },
  blobC: { width: 260, height: 260, top: 220, left: -80, backgroundColor: colors.info, opacity: 0.14 },
  blobD: { width: 300, height: 300, bottom: -120, right: -90, backgroundColor: colors.goldMuted, opacity: 0.22 },
});
