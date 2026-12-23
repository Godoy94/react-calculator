import { describe, expect, it } from 'vitest';
import type { CalculatorAction, CalculatorState } from '../types/calculator';
import {
  MAX_ENTRY_DIGITS,
  applyOperator,
  calculatorReducer,
  getDisplayText,
  hasMemory,
  initialState,
} from './calculatorEngine';
import { DIVISION_BY_ZERO_MESSAGE } from './format';

/** Executa uma sequência de ações a partir do estado inicial (ou de um estado dado). */
function run(actions: CalculatorAction[], from: CalculatorState = initialState): CalculatorState {
  return actions.reduce(calculatorReducer, from);
}

const d = (digits: string): CalculatorAction[] =>
  digits.split('').map((digit) => (digit === '.' ? { type: 'decimal' } : { type: 'digit', digit }));
const op = (operator: '+' | '-' | '*' | '/'): CalculatorAction => ({ type: 'operator', operator });
const eq: CalculatorAction = { type: 'equals' };
const display = (actions: CalculatorAction[], from?: CalculatorState) => getDisplayText(run(actions, from));

describe('calculatorReducer – estado inicial', () => {
  it('começa exibindo 0', () => {
    expect(getDisplayText(initialState)).toBe('0');
    expect(initialState.memory).toBe(0);
    expect(hasMemory(initialState)).toBe(false);
  });
});

describe('calculatorReducer – dígitos e decimais', () => {
  it('substitui o zero inicial pelo primeiro dígito', () => {
    expect(display(d('7'))).toBe('7');
  });

  it('concatena dígitos e agrupa milhares no padrão pt-BR', () => {
    expect(display(d('1234567'))).toBe('1.234.567');
  });

  it('não permite zeros à esquerda', () => {
    expect(display(d('007'))).toBe('7');
    expect(display(d('0'))).toBe('0');
  });

  it('aceita separador decimal e exibe com vírgula', () => {
    expect(display(d('12.5'))).toBe('12,5');
    expect(display([{ type: 'decimal' }, ...d('5')])).toBe('0,5');
    expect(display(d('12.'))).toBe('12,');
  });

  it('ignora um segundo separador decimal', () => {
    expect(display(d('1.2.3'))).toBe('1,23');
  });

  it('preserva zeros à direita durante a digitação', () => {
    expect(display(d('1.50'))).toBe('1,50');
  });

  it('limita a quantidade de dígitos digitados', () => {
    const state = run(d('1'.repeat(MAX_ENTRY_DIGITS + 5)));
    expect(state.entry.replace(/\D/g, '')).toHaveLength(MAX_ENTRY_DIGITS);
  });

  it('ignora dígitos inválidos', () => {
    expect(display([{ type: 'digit', digit: 'a' }])).toBe('0');
  });
});

describe('calculatorReducer – aritmética básica', () => {
  it.each([
    ['2+3', [...d('2'), op('+'), ...d('3'), eq], '5'],
    ['10-4', [...d('10'), op('-'), ...d('4'), eq], '6'],
    ['6*7', [...d('6'), op('*'), ...d('7'), eq], '42'],
    ['20/4', [...d('20'), op('/'), ...d('4'), eq], '5'],
  ])('calcula %s', (_label, actions, expected) => {
    expect(display(actions)).toBe(expected);
  });

  it('lida com decimais sem artefatos de ponto flutuante', () => {
    expect(display([...d('0.1'), op('+'), ...d('0.2'), eq])).toBe('0,3');
  });

  it('formata resultados com separador de milhar', () => {
    expect(display([...d('1000'), op('*'), ...d('1000'), eq])).toBe('1.000.000');
  });

  it('produz resultados negativos', () => {
    expect(display([...d('3'), op('-'), ...d('8'), eq])).toBe('-5');
  });

  it('mostra a expressão completa após "="', () => {
    const state = run([...d('12'), op('*'), ...d('3'), eq]);
    expect(state.expression).toBe('12 × 3 =');
    expect(state.justEvaluated).toBe(true);
  });

  it('mostra a expressão parcial após escolher um operador', () => {
    const state = run([...d('12'), op('/')]);
    expect(state.expression).toBe('12 ÷');
  });

  it('não faz nada ao pressionar "=" sem operação pendente', () => {
    expect(display([...d('9'), eq])).toBe('9');
  });

  it('substitui o operador quando dois operadores são pressionados em sequência', () => {
    expect(display([...d('8'), op('+'), op('*'), ...d('2'), eq])).toBe('16');
  });

  it('usa o operando esquerdo quando "=" é pressionado logo após o operador (5 + = → 10)', () => {
    expect(display([...d('5'), op('+'), eq])).toBe('10');
  });

  it('repete a última operação ao pressionar "=" novamente', () => {
    expect(display([...d('2'), op('+'), ...d('3'), eq, eq])).toBe('8');
    expect(display([...d('2'), op('+'), ...d('3'), eq, eq, eq])).toBe('11');
  });

  it('inicia um novo cálculo ao digitar após "="', () => {
    const state = run([...d('2'), op('+'), ...d('3'), eq, ...d('9')]);
    expect(getDisplayText(state)).toBe('9');
    expect(state.expression).toBe('');
  });

  it('continua a partir do resultado ao escolher um operador após "="', () => {
    expect(display([...d('2'), op('+'), ...d('3'), eq, op('*'), ...d('2'), eq])).toBe('10');
  });
});

describe('calculatorReducer – operações encadeadas', () => {
  it('resolve a operação pendente ao encadear operadores', () => {
    const state = run([...d('2'), op('+'), ...d('3'), op('*')]);
    expect(getDisplayText(state)).toBe('5');
    expect(state.expression).toBe('5 ×');
    expect(getDisplayText(run([...d('4'), eq], state))).toBe('20');
  });

  it('encadeia várias operações (1 + 2 + 3 + 4 =)', () => {
    expect(display([...d('1'), op('+'), ...d('2'), op('+'), ...d('3'), op('+'), ...d('4'), eq])).toBe('10');
  });

  it('registra o cálculo encadeado no histórico apenas ao pressionar "="', () => {
    const chained = run([...d('2'), op('+'), ...d('3'), op('*')]);
    expect(chained.completed).toBeNull();
    const done = run([...d('4'), eq], chained);
    expect(done.completed).toMatchObject({ expression: '5 × 4 =', result: 20 });
  });
});

describe('calculatorReducer – divisão por zero', () => {
  it('exibe mensagem de erro amigável', () => {
    const state = run([...d('5'), op('/'), ...d('0'), eq]);
    expect(state.error).toBe(DIVISION_BY_ZERO_MESSAGE);
    expect(getDisplayText(state)).toBe('Não é possível dividir por zero');
  });

  it('trata divisão por zero em operação encadeada', () => {
    const state = run([...d('5'), op('/'), ...d('0'), op('+')]);
    expect(state.error).toBe(DIVISION_BY_ZERO_MESSAGE);
  });

  it('não registra cálculos com erro como concluídos', () => {
    const state = run([...d('5'), op('/'), ...d('0'), eq]);
    expect(state.completed).toBeNull();
  });

  it('recupera do erro ao digitar um novo número', () => {
    const error = run([...d('5'), op('/'), ...d('0'), eq]);
    const recovered = run(d('4'), error);
    expect(recovered.error).toBeNull();
    expect(getDisplayText(recovered)).toBe('4');
  });

  it.each<CalculatorAction>([{ type: 'clearAll' }, { type: 'clearEntry' }, { type: 'backspace' }])(
    'recupera do erro com %o',
    (action) => {
      const error = run([...d('5'), op('/'), ...d('0'), eq]);
      expect(run([action], error).error).toBeNull();
      expect(display([action], error)).toBe('0');
    },
  );

  it('preserva a memória após um erro', () => {
    const state = run([...d('7'), { type: 'memoryAdd' }, { type: 'clearAll' }, ...d('5'), op('/'), ...d('0'), eq]);
    expect(state.memory).toBe(7);
  });

  it('0 / 0 também é erro, mas 0 / 5 é 0', () => {
    expect(run([...d('0'), op('/'), ...d('0'), eq]).error).toBe(DIVISION_BY_ZERO_MESSAGE);
    expect(display([...d('0'), op('/'), ...d('5'), eq])).toBe('0');
  });
});

describe('calculatorReducer – porcentagem', () => {
  it('converte o valor em porcentagem quando não há operação pendente', () => {
    expect(display([...d('50'), { type: 'percent' }])).toBe('0,5');
  });

  it('calcula porcentagem relativa em soma (200 + 10% = 220)', () => {
    expect(display([...d('200'), op('+'), ...d('10'), { type: 'percent' }, eq])).toBe('220');
  });

  it('calcula porcentagem relativa em subtração (200 − 10% = 180)', () => {
    expect(display([...d('200'), op('-'), ...d('10'), { type: 'percent' }, eq])).toBe('180');
  });

  it('calcula porcentagem simples em multiplicação (200 × 10% = 20)', () => {
    expect(display([...d('200'), op('*'), ...d('10'), { type: 'percent' }, eq])).toBe('20');
  });

  it('calcula porcentagem simples em divisão (50 ÷ 50% = 100)', () => {
    expect(display([...d('50'), op('/'), ...d('50'), { type: 'percent' }, eq])).toBe('100');
  });
});

describe('calculatorReducer – inversão de sinal', () => {
  it('alterna o sinal do valor atual', () => {
    expect(display([...d('5'), { type: 'toggleSign' }])).toBe('-5');
    expect(display([...d('5'), { type: 'toggleSign' }, { type: 'toggleSign' }])).toBe('5');
  });

  it('mantém o zero sem sinal', () => {
    expect(display([{ type: 'toggleSign' }])).toBe('0');
  });

  it('permite usar números negativos em operações', () => {
    expect(display([...d('5'), { type: 'toggleSign' }, op('*'), ...d('3'), eq])).toBe('-15');
  });

  it('inverte o sinal de um resultado', () => {
    expect(display([...d('2'), op('+'), ...d('3'), eq, { type: 'toggleSign' }])).toBe('-5');
  });
});

describe('calculatorReducer – backspace, CE e AC', () => {
  it('apaga o último dígito', () => {
    expect(display([...d('123'), { type: 'backspace' }])).toBe('12');
  });

  it('volta para 0 ao apagar o último dígito restante', () => {
    expect(display([...d('5'), { type: 'backspace' }])).toBe('0');
    expect(display([...d('5'), { type: 'toggleSign' }, { type: 'backspace' }])).toBe('0');
  });

  it('apaga o separador decimal', () => {
    expect(display([...d('12.'), { type: 'backspace' }, ...d('3')])).toBe('123');
  });

  it('zera o resultado exibido ao apagar após "="', () => {
    expect(display([...d('2'), op('+'), ...d('3'), eq, { type: 'backspace' }])).toBe('0');
  });

  it('CE limpa apenas a entrada atual, mantendo a operação pendente', () => {
    const state = run([...d('12'), op('+'), ...d('34'), { type: 'clearEntry' }]);
    expect(getDisplayText(state)).toBe('0');
    expect(state.operator).toBe('+');
    expect(getDisplayText(run([...d('5'), eq], state))).toBe('17');
  });

  it('AC limpa tudo, exceto a memória', () => {
    const state = run([
      ...d('9'),
      { type: 'memoryAdd' },
      { type: 'clearAll' },
      ...d('12'),
      op('+'),
      ...d('3'),
      { type: 'clearAll' },
    ]);
    expect(state).toEqual({ ...initialState, memory: 9, completionId: 0 });
  });
});

describe('calculatorReducer – memória', () => {
  it('M+ soma o valor atual à memória e ativa o indicador', () => {
    const state = run([...d('5'), { type: 'memoryAdd' }]);
    expect(state.memory).toBe(5);
    expect(hasMemory(state)).toBe(true);
  });

  it('M+ acumula e M− subtrai', () => {
    const state = run([
      ...d('5'),
      { type: 'memoryAdd' },
      { type: 'clearAll' },
      ...d('3'),
      { type: 'memoryAdd' },
      { type: 'clearAll' },
      ...d('2'),
      { type: 'memorySubtract' },
    ]);
    expect(state.memory).toBe(6);
  });

  it('MR recupera a memória no visor', () => {
    const state = run([...d('42'), { type: 'memoryAdd' }, { type: 'clearAll' }, { type: 'memoryRecall' }]);
    expect(getDisplayText(state)).toBe('42');
  });

  it('permite usar o valor recuperado em um cálculo', () => {
    expect(
      display([...d('10'), { type: 'memoryAdd' }, { type: 'clearAll' }, { type: 'memoryRecall' }, op('+'), ...d('5'), eq]),
    ).toBe('15');
  });

  it('MC limpa a memória', () => {
    const state = run([...d('5'), { type: 'memoryAdd' }, { type: 'memoryClear' }]);
    expect(state.memory).toBe(0);
    expect(hasMemory(state)).toBe(false);
  });

  it('armazena resultados de cálculos e decimais', () => {
    const state = run([...d('0.1'), op('+'), ...d('0.2'), eq, { type: 'memoryAdd' }]);
    expect(state.memory).toBe(0.3);
  });
});

describe('calculatorReducer – carregar valor (histórico)', () => {
  it('carrega um valor e reinicia a operação pendente', () => {
    const state = run([...d('2'), op('+'), { type: 'loadValue', value: 1234.5 }]);
    expect(getDisplayText(state)).toBe('1.234,5');
    expect(state.operator).toBeNull();
  });

  it('permite continuar calculando a partir do valor carregado', () => {
    expect(display([{ type: 'loadValue', value: 10 }, op('*'), ...d('3'), eq])).toBe('30');
    expect(display([{ type: 'loadValue', value: 10 }, ...d('7')])).toBe('7');
  });

  it('ignora valores não finitos', () => {
    expect(display([{ type: 'loadValue', value: Number.NaN }])).toBe('0');
  });
});

describe('applyOperator', () => {
  it('aplica os quatro operadores', () => {
    expect(applyOperator(2, '+', 3)).toBe(5);
    expect(applyOperator(2, '-', 3)).toBe(-1);
    expect(applyOperator(2, '*', 3)).toBe(6);
    expect(applyOperator(7, '/', 2)).toBe(3.5);
  });

  it('lança erro ao dividir por zero', () => {
    expect(() => applyOperator(1, '/', 0)).toThrow(DIVISION_BY_ZERO_MESSAGE);
  });
});
