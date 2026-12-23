import type {
  CalculatorAction,
  CalculatorState,
  Operator,
} from '../types/calculator';
import {
  DIVISION_BY_ZERO_MESSAGE,
  OPERATOR_SYMBOLS,
  buildExpression,
  entryToNumber,
  formatEntry,
  formatNumber,
  normalizeNumber,
  numberToEntry,
} from './format';

/** Quantidade máxima de dígitos que podem ser digitados em uma entrada. */
export const MAX_ENTRY_DIGITS = 15;

export const initialState: CalculatorState = {
  entry: '0',
  accumulator: null,
  operator: null,
  overwrite: false,
  isTyping: false,
  expression: '',
  error: null,
  memory: 0,
  justEvaluated: false,
  lastOperator: null,
  lastOperand: null,
  completed: null,
  completionId: 0,
};

/** Aplica um operador binário. Lança erro em divisão por zero. */
export function applyOperator(left: number, operator: Operator, right: number): number {
  switch (operator) {
    case '+':
      return normalizeNumber(left + right);
    case '-':
      return normalizeNumber(left - right);
    case '*':
      return normalizeNumber(left * right);
    case '/':
      if (right === 0) throw new Error(DIVISION_BY_ZERO_MESSAGE);
      return normalizeNumber(left / right);
  }
}

function countDigits(entry: string): number {
  return entry.replace(/\D/g, '').length;
}

function withError(state: CalculatorState): CalculatorState {
  return {
    ...initialState,
    memory: state.memory,
    completionId: state.completionId,
    error: DIVISION_BY_ZERO_MESSAGE,
  };
}

function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  const base = state.error ? { ...initialState, memory: state.memory, completionId: state.completionId } : state;
  const startsNew = Boolean(base.error) || base.overwrite || base.justEvaluated || !base.isTyping;
  const freshStart = base.justEvaluated || Boolean(state.error);

  if (startsNew) {
    return {
      ...base,
      entry: digit,
      overwrite: false,
      isTyping: true,
      justEvaluated: false,
      error: null,
      completed: null,
      expression: freshStart ? '' : base.expression,
      ...(freshStart ? { accumulator: null, operator: null, lastOperator: null, lastOperand: null } : {}),
    };
  }

  if (countDigits(base.entry) >= MAX_ENTRY_DIGITS) return base;

  let entry: string;
  if (base.entry === '0') entry = digit;
  else if (base.entry === '-0') entry = `-${digit}`;
  else entry = base.entry + digit;

  return { ...base, entry, completed: null };
}

function inputDecimal(state: CalculatorState): CalculatorState {
  const base = state.error ? { ...initialState, memory: state.memory, completionId: state.completionId } : state;
  const startsNew = Boolean(base.error) || base.overwrite || base.justEvaluated || !base.isTyping;
  const freshStart = base.justEvaluated || Boolean(state.error);

  if (startsNew) {
    return {
      ...base,
      entry: '0.',
      overwrite: false,
      isTyping: true,
      justEvaluated: false,
      completed: null,
      expression: freshStart ? '' : base.expression,
      ...(freshStart ? { accumulator: null, operator: null, lastOperator: null, lastOperand: null } : {}),
    };
  }

  if (base.entry.includes('.')) return base;
  return { ...base, entry: `${base.entry}.`, completed: null };
}

function inputOperator(state: CalculatorState, operator: Operator): CalculatorState {
  if (state.error) return state;
  const current = entryToNumber(state.entry);

  // Operador pressionado logo após outro operador: apenas troca o operador.
  if (state.operator !== null && state.overwrite && !state.justEvaluated) {
    const left = state.accumulator ?? current;
    return {
      ...state,
      operator,
      expression: buildExpression(left, operator),
      completed: null,
    };
  }

  if (state.operator !== null && state.accumulator !== null) {
    // Operação encadeada: resolve a pendente antes de registrar a nova.
    try {
      const result = applyOperator(state.accumulator, state.operator, current);
      return {
        ...state,
        entry: numberToEntry(result),
        accumulator: result,
        operator,
        overwrite: true,
        isTyping: false,
        justEvaluated: false,
        expression: buildExpression(result, operator),
        completed: null,
      };
    } catch {
      return withError(state);
    }
  }

  return {
    ...state,
    accumulator: current,
    operator,
    overwrite: true,
    isTyping: false,
    justEvaluated: false,
    expression: buildExpression(current, operator),
    completed: null,
  };
}

function evaluate(state: CalculatorState): CalculatorState {
  if (state.error) return state;

  let left: number;
  let operator: Operator;
  let right: number;

  if (state.operator !== null && state.accumulator !== null) {
    left = state.accumulator;
    operator = state.operator;
    // "5 + =" repete o operando esquerdo: 5 + 5.
    right = state.overwrite ? state.accumulator : entryToNumber(state.entry);
  } else if (state.justEvaluated && state.lastOperator !== null && state.lastOperand !== null) {
    // "=" repetido reaplica a última operação.
    left = entryToNumber(state.entry);
    operator = state.lastOperator;
    right = state.lastOperand;
  } else {
    return state;
  }

  const expression = `${buildExpression(left, operator, right)} =`;

  let result: number;
  try {
    result = applyOperator(left, operator, right);
  } catch {
    return { ...withError(state), expression };
  }

  const completionId = state.completionId + 1;
  return {
    ...state,
    entry: numberToEntry(result),
    accumulator: null,
    operator: null,
    overwrite: true,
    isTyping: false,
    justEvaluated: true,
    expression,
    lastOperator: operator,
    lastOperand: right,
    completed: { id: completionId, expression, result },
    completionId,
  };
}

function applyPercent(state: CalculatorState): CalculatorState {
  if (state.error) return state;
  const current = entryToNumber(state.entry);
  let value: number;

  if (state.operator !== null && state.accumulator !== null) {
    // 200 + 10% => 20 (percentual relativo ao operando esquerdo em + e −).
    value =
      state.operator === '+' || state.operator === '-'
        ? (state.accumulator * current) / 100
        : current / 100;
  } else {
    value = current / 100;
  }

  return {
    ...state,
    entry: numberToEntry(normalizeNumber(value)),
    overwrite: false,
    isTyping: false,
    justEvaluated: false,
    completed: null,
  };
}

function toggleSign(state: CalculatorState): CalculatorState {
  if (state.error) return state;
  if (entryToNumber(state.entry) === 0 && !state.entry.includes('.')) return state;
  const entry = state.entry.startsWith('-') ? state.entry.slice(1) : `-${state.entry}`;
  return { ...state, entry, completed: null };
}

function backspace(state: CalculatorState): CalculatorState {
  if (state.error) {
    return { ...initialState, memory: state.memory, completionId: state.completionId };
  }
  if (!state.isTyping || state.overwrite) {
    return { ...state, entry: '0', isTyping: true, overwrite: false, completed: null };
  }
  const shortened = state.entry.slice(0, -1);
  const entry = shortened === '' || shortened === '-' ? '0' : shortened;
  return { ...state, entry, completed: null };
}

function clearEntry(state: CalculatorState): CalculatorState {
  if (state.error) {
    return { ...initialState, memory: state.memory, completionId: state.completionId };
  }
  return {
    ...state,
    entry: '0',
    isTyping: true,
    overwrite: false,
    completed: null,
  };
}

function clearAll(state: CalculatorState): CalculatorState {
  return { ...initialState, memory: state.memory, completionId: state.completionId };
}

function memoryRecall(state: CalculatorState): CalculatorState {
  if (state.error) return state;
  return {
    ...state,
    entry: numberToEntry(state.memory),
    overwrite: true,
    isTyping: false,
    completed: null,
  };
}

function memoryModify(state: CalculatorState, sign: 1 | -1): CalculatorState {
  if (state.error) return state;
  return {
    ...state,
    memory: normalizeNumber(state.memory + sign * entryToNumber(state.entry)),
  };
}

function loadValue(state: CalculatorState, value: number): CalculatorState {
  return {
    ...initialState,
    memory: state.memory,
    completionId: state.completionId,
    entry: numberToEntry(value),
    overwrite: true,
  };
}

/** Reducer puro da calculadora. */
export function calculatorReducer(
  state: CalculatorState,
  action: CalculatorAction,
): CalculatorState {
  switch (action.type) {
    case 'digit':
      return /^\d$/.test(action.digit) ? inputDigit(state, action.digit) : state;
    case 'decimal':
      return inputDecimal(state);
    case 'operator':
      return inputOperator(state, action.operator);
    case 'equals':
      return evaluate(state);
    case 'percent':
      return applyPercent(state);
    case 'toggleSign':
      return toggleSign(state);
    case 'backspace':
      return backspace(state);
    case 'clearEntry':
      return clearEntry(state);
    case 'clearAll':
      return clearAll(state);
    case 'memoryClear':
      return { ...state, memory: 0 };
    case 'memoryRecall':
      return memoryRecall(state);
    case 'memoryAdd':
      return memoryModify(state, 1);
    case 'memorySubtract':
      return memoryModify(state, -1);
    case 'loadValue':
      return Number.isFinite(action.value) ? loadValue(state, action.value) : state;
  }
}

/** Texto principal do visor, já formatado em pt-BR. */
export function getDisplayText(state: CalculatorState): string {
  if (state.error) return state.error;
  return state.isTyping ? formatEntry(state.entry) : formatNumber(entryToNumber(state.entry));
}

/** Valor numérico atual do visor. */
export function getCurrentValue(state: CalculatorState): number {
  return entryToNumber(state.entry);
}

/** Indica se o registrador de memória possui valor diferente de zero. */
export function hasMemory(state: CalculatorState): boolean {
  return state.memory !== 0;
}

/** Símbolo do operador pendente (para destacar o botão ativo). */
export function getPendingOperatorSymbol(state: CalculatorState): string | null {
  return state.operator && state.overwrite ? OPERATOR_SYMBOLS[state.operator] : null;
}
