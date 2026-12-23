import { useEffect } from 'react';
import type { CalculatorAction } from '../types/calculator';
import { keyToAction } from '../utils/keyboard';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

/** Registra atalhos globais de teclado e os converte em ações da calculadora. */
export function useKeyboard(onAction: (action: CalculatorAction) => void): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      const action = keyToAction(event.key);
      if (!action) return;

      // Enter/Espaço em um botão focado já acionam o clique nativo.
      if (
        (event.key === 'Enter' || event.key === ' ') &&
        event.target instanceof HTMLButtonElement
      ) {
        return;
      }
      // Backspace pode navegar para trás em alguns navegadores.
      if (event.key === 'Backspace' || event.key === '/') event.preventDefault();

      onAction(action);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onAction]);
}
