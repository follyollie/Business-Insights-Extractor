import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { getStoredApiKey, setStoredApiKey, clearStoredApiKey } from "@/lib/api-key";
import { setCustomHeaderGetter } from "@workspace/api-client-react";

interface ApiKeyContextValue {
  apiKey: string | null;
  serverHasKey: boolean;
  isReady: boolean;
  showModal: boolean;
  openModal: () => void;
  closeModal: () => void;
  saveKey: (key: string) => void;
  removeKey: () => void;
}

const ApiKeyContext = createContext<ApiKeyContextValue>({
  apiKey: null,
  serverHasKey: false,
  isReady: false,
  showModal: false,
  openModal: () => {},
  closeModal: () => {},
  saveKey: () => {},
  removeKey: () => {},
});

export function ApiKeyProvider({ children }: { children: ReactNode }) {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [serverHasKey, setServerHasKey] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const stored = getStoredApiKey();
    if (stored) setApiKey(stored);

    fetch("/api/maps/key-status")
      .then((r) => r.json())
      .then((data: { configured: boolean }) => {
        setServerHasKey(data.configured);
        if (!data.configured && !stored) {
          setShowModal(true);
        }
      })
      .catch(() => {
        if (!stored) setShowModal(true);
      })
      .finally(() => setIsReady(true));
  }, []);

  useEffect(() => {
    setCustomHeaderGetter(() => {
      const key = getStoredApiKey();
      const headers: Record<string, string> = {};
      if (key) headers["x-google-maps-api-key"] = key;
      return headers;
    });
    return () => { setCustomHeaderGetter(null); };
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
    <ApiKeyContext.Provider value={{
      apiKey,
      serverHasKey,
      isReady,
      showModal,
      openModal: () => setShowModal(true),
      closeModal: () => setShowModal(false),
      saveKey,
      removeKey,
    }}>
      {children}
    </ApiKeyContext.Provider>
  );
}

export function useApiKey() {
  return useContext(ApiKeyContext);
}
