import React, { createContext, useCallback, useContext, useState } from 'react';

interface SuccessContextValue {
  message: string | null;
  show: (message: string) => void;
}

const SuccessContext = createContext<SuccessContextValue | null>(null);

export function SuccessProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);

  const show = useCallback((msg: string) => {
    setMessage(msg);
  }, []);

  return <SuccessContext.Provider value={{ message, show }}>{children}</SuccessContext.Provider>;
}

/** Call show(message) after a meaningful action completes (approval, transaction, etc). */
export function useSuccess() {
  const ctx = useContext(SuccessContext);
  if (!ctx) throw new Error('useSuccess must be used within SuccessProvider');
  return ctx;
}

export function useSuccessMessageInternal() {
  const ctx = useContext(SuccessContext);
  if (!ctx) throw new Error('useSuccessMessageInternal must be used within SuccessProvider');
  return ctx;
}
