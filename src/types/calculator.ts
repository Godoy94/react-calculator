/** Operadores binários suportados pela calculadora. */
export type Operator = '+' | '-' | '*' | '/';

/** Ações que podem ser enviadas ao reducer da calculadora. */
export type CalculatorAction =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: Operator }
  | { type: 'equals' }
  | { type: 'percent' }
  | { type: 'toggleSign' }
  | { type: 'backspace' }
  | { type: 'clearEntry' }
  | { type: 'clearAll' }
  | { type: 'memoryClear' }
  | { type: 'memoryRecall' }
  | { type: 'memoryAdd' }
  | { type: 'memorySubtract' }
  | { type: 'loadValue'; value: number };

/** Estado interno do motor da calculadora (sem efeitos colaterais). */
export interface CalculatorState {
  /** Entrada atual exibida, sempre com ponto como separador decimal interno. */
  entry: string;
  /** Valor acumulado (operando esquerdo) da operação pendente. */
  accumulator: number | null;
  /** Operação pendente. */
  operator: Operator | null;
  /** Indica que o próximo dígito substitui a entrada atual. */
  overwrite: boolean;
  /** Indica que `entry` está sendo digitado pelo usuário (formatação preserva zeros finais). */
  isTyping: boolean;
  /** Texto da linha de expressão acima do visor. */
  expression: string;
  /** Mensagem de erro (ex.: divisão por zero) ou `null`. */
  error: string | null;
  /** Registrador de memória. */
  memory: number;
  /** `true` logo após pressionar "=". */
  justEvaluated: boolean;
  /** Última operação/operando, usados para repetir "=" . */
  lastOperator: Operator | null;
  lastOperand: number | null;
  /** Resultado de um cálculo concluído com "=" (consumido pelo histórico). */
  completed: CompletedCalculation | null;
  /** Contador incremental de cálculos concluídos. */
  completionId: number;
}

export interface CompletedCalculation {
  id: number;
  expression: string;
  result: number;
}

/** Item persistido no histórico de cálculos. */
export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  value: number;
}

export type Theme = 'light' | 'dark';
