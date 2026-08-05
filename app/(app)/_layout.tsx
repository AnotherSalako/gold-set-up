import { Platform, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';
import { WebSidebar } from '@/components/nav/WebSidebar';
import { DecorativeBackground } from '@/components/ui/DecorativeBackground';

function AppStack() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Platform.OS === 'web' ? 'transparent' : colors.bg },
      }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="approvals" options={{ presentation: 'card' }} />
      <Stack.Screen name="activity-log" options={{ presentation: 'card' }} />
      <Stack.Screen name="audit-trail" options={{ presentation: 'card' }} />
      <Stack.Screen name="reconciliation" options={{ presentation: 'card' }} />
      <Stack.Screen name="alerts" options={{ presentation: 'card' }} />
      <Stack.Screen name="admin" options={{ presentation: 'card' }} />
    </Stack>
  );
}

export default function AppLayout() {
  if (Platform.OS === 'web') {
    // Every screen under (app) — tabs and the pushed detail screens alike —
    // gets the sidebar and a sane content width here, once, rather than a
    // phone-width column stretched across a desktop browser.
    return (
      <View style={styles.webRoot}>
        <WebSidebar />
        <View style={styles.webContentOuter}>
          <DecorativeBackground />
          <View style={styles.webContentInner}>
            <AppStack />
          </View>
        </View>
      </View>
    );
  }
  return <AppStack />;
}

const styles = StyleSheet.create({
  webRoot: { flex: 1, flexDirection: 'row', backgroundColor: colors.bg, minHeight: '100%' as any },
  webContentOuter: { flex: 1 },
  webContentInner: { flex: 1, width: '100%' },
});
