import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { getStoredApiKey, setStoredApiKey, clearStoredApiKey } from "@/lib/api-key";

interface ApiKeyContextValue {
  apiKey: string | null;
  serverHasKey: boolean;
  isReady: boolean;
  saveKey: (key: string) => void;
  removeKey: () => void;
}

const ApiKeyContext = createContext<ApiKeyContextValue>({
  apiKey: null,
  serverHasKey: false,
  isReady: false,
  saveKey: () => {},
  removeKey: () => {},
});

export function ApiKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [serverHasKey, setServerHasKey] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const stored = getStoredApiKey();
    if (stored) setApiKey(stored);

    fetch("/api/maps/key-status")
      .then((r) => r.json())
      .then((data: { configured: boolean }) => {
        setServerHasKey(data.configured);
      })
      .catch(() => {})
      .finally(() => setIsReady(true));
  }, []);

  const saveKey = (key: string) => {
    setStoredApiKey(key);
    setApiKey(key.trim());
  };

  const removeKey = () => {
    clearStoredApiKey();
    setApiKey(null);
  };

  return (
    <ApiKeyContext.Provider value={{ apiKey, serverHasKey, isReady, saveKey, removeKey }}>
      {children}
    </ApiKeyContext.Provider>
  );
}

export function useApiKey() {
  return useContext(ApiKeyContext);
}
