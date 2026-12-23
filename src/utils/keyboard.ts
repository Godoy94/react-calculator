import type { CalculatorAction } from '../types/calculator';

/**
 * Converte uma tecla do teclado na ação correspondente da calculadora.
 * Retorna `null` quando a tecla não é um atalho.
 */
export function keyToAction(key: string): CalculatorAction | null {
  if (/^\d$/.test(key)) return { type: 'digit', digit: key };
  switch (key) {
    case '.':
    case ',':
      return { type: 'decimal' };
    case '+':
      return { type: 'operator', operator: '+' };
    case '-':
      return { type: 'operator', operator: '-' };
    case '*':
    case 'x':
    case 'X':
      return { type: 'operator', operator: '*' };
    case '/':
      return { type: 'operator', operator: '/' };
    case 'Enter':
    case '=':
      return { type: 'equals' };
    case 'Backspace':
      return { type: 'backspace' };
    case 'Escape':
      return { type: 'clearAll' };
    case 'Delete':
      return { type: 'clearEntry' };
    case '%':
      return { type: 'percent' };
    default:
      return null;
  }
}
