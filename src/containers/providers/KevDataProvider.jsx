import { createContext, useContext } from 'react';
import { useKevData } from '../../hooks/useKevData.js';

const KevDataContext = createContext(null);

/** Loads the catalog once for the whole app. */
export function KevDataProvider({ children, url, loader }) {
  const value = useKevData(url, loader ? { loader } : undefined);
  return <KevDataContext.Provider value={value}>{children}</KevDataContext.Provider>;
}

export function useKev() {
  const ctx = useContext(KevDataContext);
  if (!ctx) throw new Error('useKev must be used inside <KevDataProvider>');
  return ctx;
}
