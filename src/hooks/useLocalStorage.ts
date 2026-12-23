import { useCallback, useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../utils/storage';

/** Estado sincronizado com o localStorage. */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validate: (value: unknown) => value is T,
): [T, (value: T | ((previous: T) => T)) => void] {
  const [value, setValue] = useState<T>(() =>
    typeof window === 'undefined' ? initialValue : readStorage(key, initialValue, validate),
  );

  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  const update = useCallback((next: T | ((previous: T) => T)) => {
    setValue((previous) => (typeof next === 'function' ? (next as (p: T) => T)(previous) : next));
  }, []);

  return [value, update];
}
