import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import * as SecureStore from '../secureStore';
import * as Device from 'expo-device';
import { migrate } from '../db/client';
import { seed } from '../db/seed';
import { logAudit } from '../db/audit';
import { createAlert } from '../db/repos/alerts';
import {
  createSession,
  extendSession,
  findUserByPhone,
  findUserById,
  getSession,
  registerDevice,
  revokeSession,
} from '../db/repos/users';
import type { User } from '../db/types';
import { biometricsAvailable, promptBiometric } from './biometrics';

const SESSION_KEY = 'gt_session_id';
const IDLE_TIMEOUT_MIN = 15;
const LOCK_AFTER_BACKGROUND_MS = 60_000;

type AuthState = 'booting' | 'unauthenticated' | 'locked' | 'authenticated';

interface AuthContextValue {
  state: AuthState;
  user: User | null;
  deviceName: string;
  biometricEnabled: boolean;
  login: (phone: string, pin: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  unlock: () => Promise<{ ok: true } | { ok: false; error: string }>;
  unlockWithPin: (pin: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  touch: () => void;
  /**
   * Demo-only: jumps straight to a seeded user's session without PIN entry,
   * for presenting role-based flows live. Still goes through the real
   * session/device/audit-log path underneath — it just skips the credential
   * check a live pitch doesn't have time for.
   */
  switchDemoRole: (userId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>('booting');
  const [user, setUser] = useState<User | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const deviceNameRef = useRef<string>(Device.deviceName ?? (Platform.OS === 'ios' ? 'iPhone' : 'Android device'));
  const sessionIdRef = useRef<string | null>(null);
  const backgroundedAtRef = useRef<number | null>(null);

  useEffect(() => {
    (async () => {
      await migrate();
      await seed();
      await biometricsAvailable().then(setBiometricEnabled);

      const storedSessionId = await SecureStore.getItemAsync(SESSION_KEY);
      if (!storedSessionId) {
        setState('unauthenticated');
        return;
      }
      const session = await getSession(storedSessionId);
      if (!session || session.revokedAt || new Date(session.expiresAt) < new Date()) {
        await SecureStore.deleteItemAsync(SESSION_KEY);
        setState('unauthenticated');
        return;
      }
      const u = await findUserById(session.userId);
      if (!u || u.status !== 'active') {
        await SecureStore.deleteItemAsync(SESSION_KEY);
        setState('unauthenticated');
        return;
      }
      sessionIdRef.current = session.id;
      setUser(u);
      setState('locked'); // re-entering the app always requires unlock, even with a valid session
    })();
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (next === 'background' || next === 'inactive') {
        backgroundedAtRef.current = Date.now();
      } else if (next === 'active') {
        const bgAt = backgroundedAtRef.current;
        backgroundedAtRef.current = null;
        if (bgAt && Date.now() - bgAt > LOCK_AFTER_BACKGROUND_MS && sessionIdRef.current) {
          setState((s) => (s === 'authenticated' ? 'locked' : s));
        }
      }
    });
    return () => sub.remove();
  }, []);

  const login = useCallback(async (phone: string, pin: string) => {
    const found = await findUserByPhone(phone.trim());
    if (!found || found.pin !== pin) {
      return { ok: false as const, error: 'Incorrect phone number or PIN.' };
    }
    if (found.status !== 'active') {
      return { ok: false as const, error: 'This account has been disabled by the owner.' };
    }
    const device = await registerDevice(found.id, deviceNameRef.current, Platform.OS);
    const session = await createSession(found.id, device.id, IDLE_TIMEOUT_MIN);
    await SecureStore.setItemAsync(SESSION_KEY, session.id);
    sessionIdRef.current = session.id;
    await logAudit({ actor: found, deviceName: deviceNameRef.current, action: 'login', entityType: 'session', entityId: session.id });
    if (!device.trusted) {
      await createAlert({
        type: 'new_device',
        severity: 'high',
        message: `Login from a new device (${deviceNameRef.current}) on ${found.name}'s account.`,
        relatedEntityId: found.id,
      });
    }
    setUser(found);
    setState('authenticated');
    return { ok: true as const };
  }, []);

  const switchDemoRole = useCallback(async (userId: string) => {
    const target = await findUserById(userId);
    if (!target) return;
    if (sessionIdRef.current) {
      await revokeSession(sessionIdRef.current);
    }
    const device = await registerDevice(target.id, deviceNameRef.current, Platform.OS);
    const session = await createSession(target.id, device.id, IDLE_TIMEOUT_MIN);
    await SecureStore.setItemAsync(SESSION_KEY, session.id);
    sessionIdRef.current = session.id;
    await logAudit({ actor: target, deviceName: deviceNameRef.current, action: 'login', entityType: 'session', entityId: session.id });
    setUser(target);
    setState('authenticated');
  }, []);

  const logout = useCallback(async () => {
    if (sessionIdRef.current) {
      await revokeSession(sessionIdRef.current);
      if (user) {
        await logAudit({ actor: user, deviceName: deviceNameRef.current, action: 'logout', entityType: 'session', entityId: sessionIdRef.current });
      }
    }
    await SecureStore.deleteItemAsync(SESSION_KEY);
    sessionIdRef.current = null;
    setUser(null);
    setState('unauthenticated');
  }, [user]);

  const unlock = useCallback(async () => {
    const ok = await promptBiometric('Unlock Adunni Gold Exchange');
    if (!ok) return { ok: false as const, error: 'Biometric verification failed or was cancelled.' };
    if (sessionIdRef.current) await extendSession(sessionIdRef.current, IDLE_TIMEOUT_MIN);
    setState('authenticated');
    return { ok: true as const };
  }, []);

  const unlockWithPin = useCallback(
    async (pin: string) => {
      if (!user) return { ok: false as const, error: 'No active user.' };
      if (user.pin !== pin) return { ok: false as const, error: 'Incorrect PIN.' };
      if (sessionIdRef.current) await extendSession(sessionIdRef.current, IDLE_TIMEOUT_MIN);
      setState('authenticated');
      return { ok: true as const };
    },
    [user]
  );

  const touch = useCallback(() => {
    if (sessionIdRef.current) extendSession(sessionIdRef.current, IDLE_TIMEOUT_MIN);
  }, []);

  return (
    <AuthContext.Provider
      value={{ state, user, deviceName: deviceNameRef.current, biometricEnabled, login, logout, unlock, unlockWithPin, touch, switchDemoRole }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
