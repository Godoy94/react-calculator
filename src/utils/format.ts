import type { Operator } from '../types/calculator';

/** Símbolos tipográficos dos operadores (usados na UI). */
export const OPERATOR_SYMBOLS: Record<Operator, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

/** Mensagem exibida ao tentar dividir por zero. */
export const DIVISION_BY_ZERO_MESSAGE = 'Não é possível dividir por zero';

const MAX_SIGNIFICANT_DIGITS = 12;

/**
 * Normaliza o resultado de uma operação para evitar artefatos de ponto flutuante
 * (ex.: 0,1 + 0,2 = 0,30000000000000004).
 */
export function normalizeNumber(value: number): number {
  if (!Number.isFinite(value)) return value;
  return Number.parseFloat(value.toPrecision(MAX_SIGNIFICANT_DIGITS));
}

/** Converte um número para a representação interna de entrada (ponto decimal, sem expoente). */
export function numberToEntry(value: number): string {
  const normalized = normalizeNumber(value);
  if (!Number.isFinite(normalized)) return '0';
  let text = String(normalized);
  if (text.includes('e')) {
    // Números muito grandes/pequenos: expande a notação científica.
    text = normalized.toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 20 });
  }
  return text;
}

/** Converte a entrada interna em número. */
export function entryToNumber(entry: string): number {
  const parsed = Number.parseFloat(entry);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Formata um número no padrão pt-BR (milhar com ponto, decimal com vírgula). */
export function formatNumber(value: number): string {
  const normalized = normalizeNumber(value);
  if (!Number.isFinite(normalized)) return DIVISION_BY_ZERO_MESSAGE;
  return new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: MAX_SIGNIFICANT_DIGITS,
  }).format(normalized);
}

/**
 * Formata a entrada em digitação no padrão pt-BR, preservando a vírgula final
 * e zeros à direita digitados pelo usuário (ex.: "12." -> "12," e "1.50" -> "1,50").
 */
export function formatEntry(entry: string): string {
  const negative = entry.startsWith('-');
  const unsigned = negative ? entry.slice(1) : entry;
  const dotIndex = unsigned.indexOf('.');
  const integerPart = dotIndex === -1 ? unsigned : unsigned.slice(0, dotIndex);
  const fractionPart = dotIndex === -1 ? '' : unsigned.slice(dotIndex + 1);
  const groupedInteger = (integerPart === '' ? '0' : integerPart).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    '.',
  );
  const formatted =
    dotIndex === -1 ? groupedInteger : `${groupedInteger},${fractionPart}`;
  return negative && formatted !== '0' ? `-${formatted}` : formatted;
}

/** Monta a expressão "a ⊕ b" formatada em pt-BR. */
export function buildExpression(left: number, operator: Operator, right?: number): string {
  const base = `${formatNumber(left)} ${OPERATOR_SYMBOLS[operator]}`;
  return right === undefined ? base : `${base} ${formatNumber(right)}`;
}
