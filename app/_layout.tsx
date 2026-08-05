import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider, useAuth } from '@/lib/auth/AuthContext';
import { IntroScreen } from '@/screens/IntroScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { LockScreen } from '@/screens/LockScreen';
import { TourProvider } from '@/lib/demo/TourContext';
import { TourOverlay } from '@/components/demo/TourOverlay';
import { DemoRoleSwitcher } from '@/components/demo/DemoRoleSwitcher';
import { SuccessProvider } from '@/lib/feedback/SuccessContext';
import { SuccessOverlay } from '@/components/ui/SuccessOverlay';
import { LoginTransition } from '@/components/ui/LoginTransition';
import { colors } from '@/constants/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SuccessProvider>
            <StatusBar style="dark" />
            <RootGate />
            <SuccessOverlay />
          </SuccessProvider>
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

function RootGate() {
  const { state } = useAuth();
  const [showIntro, setShowIntro] = useState(true);
  const [justLoggedIn, setJustLoggedIn] = useState(false);
  const prevStateRef = useRef(state);

  useEffect(() => {
    if (state !== 'booting') {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [state]);

  useEffect(() => {
    if (prevStateRef.current !== 'authenticated' && state === 'authenticated') {
      setJustLoggedIn(true);
    }
    prevStateRef.current = state;
  }, [state]);

  if (state === 'booting') {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }
  if (state === 'unauthenticated') {
    return showIntro ? <IntroScreen onBegin={() => setShowIntro(false)} /> : <LoginScreen />;
  }
  if (state === 'locked') return <LockScreen />;

  return (
    <TourProvider>
      <Slot />
      <DemoRoleSwitcher />
      <TourOverlay />
      {justLoggedIn && <LoginTransition onDone={() => setJustLoggedIn(false)} />}
    </TourProvider>
  );
}

const styles = StyleSheet.create({
  boot: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
});
