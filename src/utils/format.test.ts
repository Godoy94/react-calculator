import { describe, expect, it } from 'vitest';
import {
  buildExpression,
  entryToNumber,
  formatEntry,
  formatNumber,
  normalizeNumber,
  numberToEntry,
} from './format';

describe('formatNumber', () => {
  it('usa vírgula como separador decimal', () => {
    expect(formatNumber(1234.5)).toBe('1.234,5');
  });

  it('agrupa milhares com ponto', () => {
    expect(formatNumber(1000000)).toBe('1.000.000');
  });

  it('remove artefatos de ponto flutuante', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0,3');
  });

  it('formata negativos', () => {
    expect(formatNumber(-42.25)).toBe('-42,25');
  });
});

describe('formatEntry', () => {
  it('preserva a vírgula final durante a digitação', () => {
    expect(formatEntry('12.')).toBe('12,');
  });

  it('preserva zeros à direita', () => {
    expect(formatEntry('1.50')).toBe('1,50');
  });

  it('agrupa milhares', () => {
    expect(formatEntry('1234567.8')).toBe('1.234.567,8');
  });

  it('formata negativos', () => {
    expect(formatEntry('-1234')).toBe('-1.234');
  });

  it('não exibe "-0"', () => {
    expect(formatEntry('-0')).toBe('0');
  });
});

describe('conversões', () => {
  it('numberToEntry evita notação científica', () => {
    expect(numberToEntry(1e21)).not.toContain('e');
    expect(numberToEntry(0.0000001)).not.toContain('e');
  });

  it('numberToEntry normaliza e trata valores não finitos', () => {
    expect(numberToEntry(0.1 + 0.2)).toBe('0.3');
    expect(numberToEntry(Number.POSITIVE_INFINITY)).toBe('0');
  });

  it('entryToNumber converte entradas incompletas', () => {
    expect(entryToNumber('12.')).toBe(12);
    expect(entryToNumber('-')).toBe(0);
    expect(entryToNumber('abc')).toBe(0);
  });

  it('normalizeNumber mantém valores não finitos', () => {
    expect(normalizeNumber(Number.NaN)).toBeNaN();
  });
});

describe('buildExpression', () => {
  it('monta expressões com símbolos tipográficos', () => {
    expect(buildExpression(1500, '*')).toBe('1.500 ×');
    expect(buildExpression(1500, '/', 2.5)).toBe('1.500 ÷ 2,5');
    expect(buildExpression(1, '-', 2)).toBe('1 − 2');
  });
});
