import { describe, expect, it } from 'vitest';
import { MAX_HISTORY_ITEMS, addHistoryItem, createHistoryItem, isHistoryList } from './history';
import { keyToAction } from './keyboard';
import { readStorage, writeStorage } from './storage';

describe('keyToAction', () => {
  it.each(['0', '5', '9'])('mapeia o dígito %s', (digit) => {
    expect(keyToAction(digit)).toEqual({ type: 'digit', digit });
  });

  it.each([
    ['.', { type: 'decimal' }],
    [',', { type: 'decimal' }],
    ['+', { type: 'operator', operator: '+' }],
    ['-', { type: 'operator', operator: '-' }],
    ['*', { type: 'operator', operator: '*' }],
    ['/', { type: 'operator', operator: '/' }],
    ['Enter', { type: 'equals' }],
    ['=', { type: 'equals' }],
    ['Backspace', { type: 'backspace' }],
    ['Escape', { type: 'clearAll' }],
    ['Delete', { type: 'clearEntry' }],
    ['%', { type: 'percent' }],
  ])('mapeia a tecla %s', (key, action) => {
    expect(keyToAction(key)).toEqual(action);
  });

  it('retorna null para teclas sem atalho', () => {
    expect(keyToAction('a')).toBeNull();
    expect(keyToAction('Tab')).toBeNull();
  });
});

describe('history utils', () => {
  const completed = { id: 1, expression: '2 + 3 =', result: 5 };

  it('cria itens formatados em pt-BR', () => {
    const item = createHistoryItem({ id: 2, expression: '1000 × 1,5 =', result: 1500 }, 1000);
    expect(item).toEqual({ id: '1000-2', expression: '1000 × 1,5 =', result: '1.500', value: 1500 });
  });

  it('adiciona itens no topo', () => {
    const first = createHistoryItem(completed, 1);
    const second = createHistoryItem({ ...completed, id: 2 }, 2);
    expect(addHistoryItem([first], second)[0]).toBe(second);
  });

  it('limita o tamanho do histórico', () => {
    const items = Array.from({ length: MAX_HISTORY_ITEMS }, (_, i) => createHistoryItem({ ...completed, id: i }, i));
    const next = addHistoryItem(items, createHistoryItem({ ...completed, id: 999 }, 999));
    expect(next).toHaveLength(MAX_HISTORY_ITEMS);
    expect(next[0]?.id).toBe('999-999');
  });

  it('valida listas de histórico', () => {
    expect(isHistoryList([createHistoryItem(completed)])).toBe(true);
    expect(isHistoryList([])).toBe(true);
    expect(isHistoryList([{ id: 1 }])).toBe(false);
    expect(isHistoryList('x')).toBe(false);
    expect(isHistoryList([{ id: 'a', expression: 'e', result: 'r', value: Number.NaN }])).toBe(false);
  });
});

describe('storage utils', () => {
  const isNumber = (value: unknown): value is number => typeof value === 'number';

  it('grava e lê valores', () => {
    writeStorage('k', 42);
    expect(readStorage('k', 0, isNumber)).toBe(42);
  });

  it('retorna o fallback quando não há valor, o JSON é inválido ou o tipo não confere', () => {
    expect(readStorage('missing', 7, isNumber)).toBe(7);
    window.localStorage.setItem('bad', '{not json');
    expect(readStorage('bad', 7, isNumber)).toBe(7);
    window.localStorage.setItem('str', '"texto"');
    expect(readStorage('str', 7, isNumber)).toBe(7);
  });
});
