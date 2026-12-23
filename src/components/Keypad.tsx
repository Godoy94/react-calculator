import type { CalculatorAction, Operator } from '../types/calculator';
import { CalculatorButton } from './CalculatorButton';

interface KeypadProps {
  dispatch: (action: CalculatorAction) => void;
  pendingOperator: Operator | null;
  showPending: boolean;
}

export function Keypad({ dispatch, pendingOperator, showPending }: KeypadProps) {
  const digit = (d: string) => (
    <CalculatorButton
      key={d}
      label={d}
      ariaLabel={d}
      onClick={() => dispatch({ type: 'digit', digit: d })}
    />
  );
  const operator = (op: Operator, symbol: string, ariaLabel: string) => (
    <CalculatorButton
      label={symbol}
      ariaLabel={ariaLabel}
      variant="operator"
      active={showPending && pendingOperator === op}
      onClick={() => dispatch({ type: 'operator', operator: op })}
    />
  );

  return (
    <div className="keypad" role="group" aria-label="Teclado da calculadora">
      <CalculatorButton label="MC" ariaLabel="Limpar memória" variant="memory" onClick={() => dispatch({ type: 'memoryClear' })} />
      <CalculatorButton label="MR" ariaLabel="Recuperar memória" variant="memory" onClick={() => dispatch({ type: 'memoryRecall' })} />
      <CalculatorButton label="M+" ariaLabel="Somar à memória" variant="memory" onClick={() => dispatch({ type: 'memoryAdd' })} />
      <CalculatorButton label="M−" ariaLabel="Subtrair da memória" variant="memory" onClick={() => dispatch({ type: 'memorySubtract' })} />

      <CalculatorButton label="AC" ariaLabel="Limpar tudo" variant="function" onClick={() => dispatch({ type: 'clearAll' })} />
      <CalculatorButton label="CE" ariaLabel="Limpar entrada" variant="function" onClick={() => dispatch({ type: 'clearEntry' })} />
      <CalculatorButton label="±" ariaLabel="Inverter sinal" variant="function" onClick={() => dispatch({ type: 'toggleSign' })} />
      <CalculatorButton label="%" ariaLabel="Porcentagem" variant="function" onClick={() => dispatch({ type: 'percent' })} />

      {digit('7')}
      {digit('8')}
      {digit('9')}
      {operator('/', '÷', 'Dividir')}

      {digit('4')}
      {digit('5')}
      {digit('6')}
      {operator('*', '×', 'Multiplicar')}

      {digit('1')}
      {digit('2')}
      {digit('3')}
      {operator('-', '−', 'Subtrair')}

      <CalculatorButton label="⌫" ariaLabel="Apagar último dígito" variant="function" onClick={() => dispatch({ type: 'backspace' })} />
      {digit('0')}
      <CalculatorButton label="," ariaLabel="Separador decimal" onClick={() => dispatch({ type: 'decimal' })} />
      {operator('+', '+', 'Somar')}

      <CalculatorButton label="=" ariaLabel="Igual" variant="equals" wide onClick={() => dispatch({ type: 'equals' })} />
    </div>
  );
}
