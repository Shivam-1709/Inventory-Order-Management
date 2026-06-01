import { createContext, useCallback, useContext, useState } from "react";
import { api } from "../api/client";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const showMessage = useCallback((text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  }, []);

  const runAction = useCallback(
    async (action, successText) => {
      setLoading(true);
      try {
        const result = await action();
        if (successText) showMessage(successText, "success");
        return result;
      } catch (error) {
        showMessage(error.message || "Something went wrong", "error");
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [showMessage]
  );

  const value = {
    api,
    message,
    loading,
    showMessage,
    runAction,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
