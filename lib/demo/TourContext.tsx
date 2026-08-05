import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { router } from 'expo-router';
import { listUsers } from '@/lib/db/repos/users';
import { useAuth } from '@/lib/auth/AuthContext';
import { TOUR_STEPS } from './tourSteps';
import type { Role } from '@/lib/db/types';

interface TourContextValue {
  active: boolean;
  stepIndex: number;
  stepCount: number;
  currentStep: (typeof TOUR_STEPS)[number] | null;
  start: () => void;
  next: () => void;
  skip: () => void;
}

const TourContext = createContext<TourContextValue | null>(null);

export function TourProvider({ children }: { children: React.ReactNode }) {
  const { user, switchDemoRole } = useAuth();
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const roleMapRef = useRef<Record<Role, string> | null>(null);

  const resolveRole = useCallback(async () => {
    if (!roleMapRef.current) {
      const users = await listUsers();
      const map = {} as Record<Role, string>;
      for (const u of users) if (!map[u.role]) map[u.role] = u.id;
      roleMapRef.current = map;
    }
    return roleMapRef.current;
  }, []);

  const goToStep = useCallback(
    async (index: number) => {
      const step = TOUR_STEPS[index];
      if (!step) return;
      if (step.asRole && user?.role !== step.asRole) {
        const map = await resolveRole();
        const targetId = map[step.asRole];
        if (targetId) await switchDemoRole(targetId);
      }
      router.push(step.navigateTo as never);
    },
    [resolveRole, switchDemoRole, user?.role]
  );

  const start = useCallback(() => {
    setStepIndex(0);
    setActive(true);
    goToStep(0);
  }, [goToStep]);

  const next = useCallback(() => {
    setStepIndex((i) => {
      const nextIndex = i + 1;
      if (nextIndex >= TOUR_STEPS.length) {
        setActive(false);
        return i;
      }
      goToStep(nextIndex);
      return nextIndex;
    });
  }, [goToStep]);

  const skip = useCallback(() => setActive(false), []);

  const currentStep = active ? TOUR_STEPS[stepIndex] ?? null : null;

  return (
    <TourContext.Provider value={{ active, stepIndex, stepCount: TOUR_STEPS.length, currentStep, start, next, skip }}>
      {children}
    </TourContext.Provider>
  );
}

export function useTour() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error('useTour must be used within TourProvider');
  return ctx;
}
