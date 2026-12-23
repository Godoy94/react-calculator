import type { CalculatorState } from '../types/calculator';
import { getDisplayText, hasMemory } from '../utils/calculatorEngine';
import { OPERATOR_SYMBOLS, formatNumber } from '../utils/format';

interface DisplayProps {
  state: CalculatorState;
}

export function Display({ state }: DisplayProps) {
  const text = getDisplayText(state);
  const isError = state.error !== null;
  const lengthClass = text.length > 16 ? 'display__value--xs' : text.length > 11 ? 'display__value--sm' : '';
  const memoryActive = hasMemory(state);
  const pendingSymbol = state.operator ? OPERATOR_SYMBOLS[state.operator] : null;

  return (
    <div className={`display${isError ? ' display--error' : ''}`}>
      <div className="display__meta">
        <span
          className={`display__memory${memoryActive ? ' display__memory--active' : ''}`}
          aria-label={memoryActive ? `Memória: ${formatNumber(state.memory)}` : 'Memória vazia'}
          title={memoryActive ? `Memória: ${formatNumber(state.memory)}` : 'Memória vazia'}
        >
          M
        </span>
        <span className="display__expression" data-testid="expression">
          {state.expression || '\u00a0'}
        </span>
      </div>
      <output
        className={`display__value ${lengthClass}`.trim()}
        data-testid="display"
        aria-live="polite"
        aria-atomic="true"
        aria-label={isError ? `Erro: ${text}` : `Resultado: ${text}`}
      >
        {text}
      </output>
      {pendingSymbol && state.overwrite && !state.justEvaluated && (
        <span className="display__pending" aria-hidden="true">
          {pendingSymbol}
        </span>
      )}
    </div>
  );
}
