import type { CalculatorAction, CalculatorState } from '../types/calculator';
import { Display } from './Display';
import { Keypad } from './Keypad';

interface CalculatorProps {
  state: CalculatorState;
  dispatch: (action: CalculatorAction) => void;
}

export function Calculator({ state, dispatch }: CalculatorProps) {
  return (
    <section className="calculator" aria-label="Calculadora">
      <Display state={state} />
      <Keypad
        dispatch={dispatch}
        pendingOperator={state.operator}
        showPending={state.overwrite && !state.justEvaluated}
      />
    </section>
  );
}
