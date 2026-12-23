import type { CompletedCalculation, HistoryItem } from '../types/calculator';
import { formatNumber } from './format';

/** Quantidade máxima de itens mantidos no histórico. */
export const MAX_HISTORY_ITEMS = 50;

function isHistoryItem(value: unknown): value is HistoryItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.expression === 'string' &&
    typeof item.result === 'string' &&
    typeof item.value === 'number' &&
    Number.isFinite(item.value)
  );
}

export function isHistoryList(value: unknown): value is HistoryItem[] {
  return Array.isArray(value) && value.every(isHistoryItem);
}

/** Cria um item de histórico a partir de um cálculo concluído. */
export function createHistoryItem(completed: CompletedCalculation, now = Date.now()): HistoryItem {
  return {
    id: `${now}-${completed.id}`,
    expression: completed.expression,
    result: formatNumber(completed.result),
    value: completed.result,
  };
}

/** Adiciona um item no topo do histórico, respeitando o limite máximo. */
export function addHistoryItem(history: HistoryItem[], item: HistoryItem): HistoryItem[] {
  return [item, ...history].slice(0, MAX_HISTORY_ITEMS);
}
