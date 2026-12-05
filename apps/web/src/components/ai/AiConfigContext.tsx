'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PROVIDERS, type ProviderId } from '@/lib/ai/providers';

interface AiConfig {
  provider: ProviderId;
  model: string;
  apiKey: string;
  remember: boolean;
  setProvider: (id: ProviderId) => void;
  setModel: (model: string) => void;
  setApiKey: (key: string) => void;
  setRemember: (remember: boolean) => void;
}

const AiConfigContext = createContext<AiConfig | null>(null);

const KEYS = {
  provider: 'vigil-ai-provider',
  model: 'vigil-ai-model',
  remember: 'vigil-ai-remember',
  apiKey: 'vigil-ai-key',
} as const;

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function AiConfigProvider({ children }: { children: React.ReactNode }) {
  const [provider, setProviderState] = useState<ProviderId>('gemini');
  const [model, setModel] = useState<string>(PROVIDERS.gemini.defaultModel);
  const [apiKey, setApiKeyState] = useState('');
  const [remember, setRememberState] = useState(false);

  useEffect(() => {
    const storedProvider = readLocal(KEYS.provider);
    if (storedProvider && storedProvider in PROVIDERS) {
      const id = storedProvider as ProviderId;
      setProviderState(id);
      setModel(readLocal(KEYS.model) ?? PROVIDERS[id].defaultModel);
    }
    const storedRemember = readLocal(KEYS.remember) === '1';
    setRememberState(storedRemember);
    try {
      const key = storedRemember
        ? (localStorage.getItem(KEYS.apiKey) ?? '')
        : (sessionStorage.getItem(KEYS.apiKey) ?? '');
      if (key) setApiKeyState(key);
    } catch {
      // Storage unavailable; the key stays in memory only.
    }
  }, []);

  const persist = (store: Storage | null, key: string, value: string) => {
    try {
      store?.setItem(key, value);
    } catch {
      // Ignore storage being unavailable.
    }
  };

  const setProvider = useCallback((id: ProviderId) => {
    setProviderState(id);
    const nextModel = PROVIDERS[id].defaultModel;
    setModel(nextModel);
    persist(typeof window === 'undefined' ? null : localStorage, KEYS.provider, id);
    persist(typeof window === 'undefined' ? null : localStorage, KEYS.model, nextModel);
  }, []);

  const setModelPersisted = useCallback((next: string) => {
    setModel(next);
    persist(typeof window === 'undefined' ? null : localStorage, KEYS.model, next);
  }, []);

  const writeKey = (key: string, rememberIt: boolean) => {
    try {
      sessionStorage.setItem(KEYS.apiKey, key);
      if (rememberIt) localStorage.setItem(KEYS.apiKey, key);
      else localStorage.removeItem(KEYS.apiKey);
    } catch {
      // Ignore storage being unavailable; the key stays in memory.
    }
  };

  const setApiKey = useCallback(
    (key: string) => {
      setApiKeyState(key);
      writeKey(key, remember);
    },
    [remember],
  );

  const setRemember = useCallback(
    (next: boolean) => {
      setRememberState(next);
      persist(typeof window === 'undefined' ? null : localStorage, KEYS.remember, next ? '1' : '0');
      writeKey(apiKey, next);
    },
    [apiKey],
  );

  return (
    <AiConfigContext.Provider
      value={{
        provider,
        model,
        apiKey,
        remember,
        setProvider,
        setModel: setModelPersisted,
        setApiKey,
        setRemember,
      }}
    >
      {children}
    </AiConfigContext.Provider>
  );
}

export function useAiConfig(): AiConfig {
  const value = useContext(AiConfigContext);
  if (!value) throw new Error('useAiConfig must be used within an AiConfigProvider.');
  return value;
}
