/** Chaves usadas no localStorage. */
export const STORAGE_KEYS = {
  history: 'appCalculator:history',
  theme: 'appCalculator:theme',
} as const;

/** Lê e desserializa um valor do localStorage, retornando `fallback` em caso de erro. */
export function readStorage<T>(key: string, fallback: T, validate: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/** Serializa e grava um valor no localStorage, ignorando falhas (modo privado, cota etc.). */
export function writeStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Armazenamento indisponível: segue sem persistir.
  }
}
