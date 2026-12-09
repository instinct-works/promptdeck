import { createContext, useContext } from 'react';

export type View =
  | { name: 'library' }
  | { name: 'settings' }
  | { name: 'appearance' }
  | { name: 'editor'; id: string | null }
  | { name: 'composer'; id: string };

export type Nav = { view: View; go: (view: View) => void; back: () => void; tab: (name: 'library' | 'settings') => void };

export const NavContext = createContext<Nav>({
  view: { name: 'library' },
  go: () => undefined,
  back: () => undefined,
  tab: () => undefined,
});

export const useNav = (): Nav => useContext(NavContext);
