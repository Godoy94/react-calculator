import { useEffect } from 'react';
import type { Theme } from '../types/calculator';
import { STORAGE_KEYS } from '../utils/storage';
import { useLocalStorage } from './useLocalStorage';

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

function getPreferredTheme(): Theme {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

/** Gerencia o tema claro/escuro, persistindo a escolha no localStorage. */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useLocalStorage<Theme>(STORAGE_KEYS.theme, getPreferredTheme(), isTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => setTheme((previous) => (previous === 'dark' ? 'light' : 'dark'));

  return { theme, toggleTheme };
}
