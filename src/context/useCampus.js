import { createContext, useContext } from 'react';

export const CampusContext = createContext(null);

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
