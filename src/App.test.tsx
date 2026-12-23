import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { STORAGE_KEYS } from './utils/storage';

const display = () => screen.getByTestId('display');
const press = async (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(screen.getByRole('button', { name }));

async function clickSequence(user: ReturnType<typeof userEvent.setup>, names: string[]) {
  for (const name of names) await press(user, name);
}

describe('App – renderização', () => {
  it('renderiza o título, o visor, o teclado e o histórico vazio', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Calculadora' })).toBeInTheDocument();
    expect(display()).toHaveTextContent('0');
    expect(screen.getByRole('group', { name: 'Teclado da calculadora' })).toBeInTheDocument();
    expect(screen.getByText(/Nenhum cálculo ainda\./)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpar histórico' })).toBeDisabled();
  });

  it('exibe a dica de atalhos de teclado em pt-BR', () => {
    render(<App />);
    expect(screen.getByText(/Atalhos:/)).toBeInTheDocument();
  });
});

describe('App – cliques nos botões', () => {
  it('realiza uma soma e registra no histórico', async () => {
    const user = userEvent.setup();
    render(<App />);
    await clickSequence(user, ['1', '2', 'Somar', '3', '0', 'Igual']);
    expect(display()).toHaveTextContent('42');
    expect(screen.getByTestId('expression')).toHaveTextContent('12 + 30 =');

    const list = screen.getByRole('list', { name: 'Cálculos anteriores' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    expect(within(list).getByText('12 + 30 =')).toBeInTheDocument();
  });

  it('usa vírgula como separador decimal e formata milhares', async () => {
    const user = userEvent.setup();
    render(<App />);
    await clickSequence(user, ['1', '2', '3', '4', 'Separador decimal', '5', 'Multiplicar', '2', 'Igual']);
    expect(display()).toHaveTextContent('2.469');
  });

  it('encadeia operações', async () => {
    const user = userEvent.setup();
    render(<App />);
    await clickSequence(user, ['2', 'Somar', '3', 'Multiplicar', '4', 'Igual']);
    expect(display()).toHaveTextContent('20');
  });

  it('destaca o operador pendente', async () => {
    const user = userEvent.setup();
    render(<App />);
    await clickSequence(user, ['9', 'Dividir']);
    expect(screen.getByRole('button', { name: 'Dividir' })).toHaveAttribute('aria-pressed', 'true');
    await press(user, '3');
    expect(screen.getByRole('button', { name: 'Dividir' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('calcula porcentagem, inverte sinal e apaga dígitos', async () => {
    const user = userEvent.setup();
    render(<App />);
    await clickSequence(user, ['5', '0', 'Porcentagem']);
    expect(display()).toHaveTextContent('0,5');
    await clickSequence(user, ['Limpar tudo', '8', 'Inverter sinal']);
    expect(display()).toHaveTextContent('-8');
    await clickSequence(user, ['Limpar tudo', '1', '2', '3', 'Apagar último dígito']);
    expect(display()).toHaveTextContent('12');
  });

  it('CE limpa a entrada e AC limpa tudo', async () => {
    const user = userEvent.setup();
    render(<App />);
    await clickSequence(user, ['7', 'Somar', '9', 'Limpar entrada']);
    expect(display()).toHaveTextContent('0');
    await clickSequence(user, ['2', 'Igual']);
    expect(display()).toHaveTextContent('9');
    await clickSequence(user, ['Limpar tudo']);
    expect(display()).toHaveTextContent('0');
    expect(screen.getByTestId('expression').textContent?.trim()).toBe('');
  });
});

describe('App – divisão por zero', () => {
  it('mostra a mensagem de erro e se recupera', async () => {
    const user = userEvent.setup();
    render(<App />);
    await clickSequence(user, ['5', 'Dividir', '0', 'Igual']);
    expect(display()).toHaveTextContent('Não é possível dividir por zero');
    expect(screen.queryByRole('list', { name: 'Cálculos anteriores' })).not.toBeInTheDocument();

    await press(user, 'Limpar tudo');
    expect(display()).toHaveTextContent('0');
  });
});

describe('App – memória', () => {
  it('armazena, recupera e limpa a memória com indicador visual', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByLabelText('Memória vazia')).toBeInTheDocument();

    await clickSequence(user, ['1', '5', 'Somar à memória', 'Limpar tudo']);
    expect(screen.getByLabelText('Memória: 15')).toBeInTheDocument();

    await clickSequence(user, ['Recuperar memória', 'Somar', '5', 'Igual']);
    expect(display()).toHaveTextContent('20');

    await clickSequence(user, ['Subtrair da memória']);
    expect(screen.getByLabelText('Memória: -5')).toBeInTheDocument();

    await press(user, 'Limpar memória');
    expect(screen.getByLabelText('Memória vazia')).toBeInTheDocument();
  });
});

describe('App – teclado', () => {
  it('aceita dígitos, operadores, vírgula e Enter', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard('1,5+2,5{Enter}');
    expect(display()).toHaveTextContent('4');
  });

  it('aceita ponto como separador decimal e os operadores * e /', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard('2.5*4=');
    expect(display()).toHaveTextContent('10');
    await user.keyboard('/4{Enter}');
    expect(display()).toHaveTextContent('2,5');
  });

  it('usa Backspace, porcentagem e Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard('123{Backspace}');
    expect(display()).toHaveTextContent('12');
    await user.keyboard('%');
    expect(display()).toHaveTextContent('0,12');
    await user.keyboard('{Escape}');
    expect(display()).toHaveTextContent('0');
  });

  it('ignora teclas com modificadores', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard('{Control>}5{/Control}');
    expect(display()).toHaveTextContent('0');
  });
});

describe('App – histórico', () => {
  it('registra cálculos, persiste no localStorage e reutiliza um resultado', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.keyboard('6*7{Enter}');
    await user.keyboard('100/8{Enter}');

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('100 ÷ 8 =');
    expect(items[0]).toHaveTextContent('12,5');

    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.history) ?? '[]') as unknown[];
    expect(stored).toHaveLength(2);

    unmount();
    render(<App />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: /6 × 7 = 42/ }));
    expect(display()).toHaveTextContent('42');
    await user.keyboard('+8{Enter}');
    expect(display()).toHaveTextContent('50');

    // Após clicar com o mouse em um botão, o Enter continua funcionando como "=".
    await press(user, '9');
    await user.keyboard('*3{Enter}');
    expect(display()).toHaveTextContent('27');
  });

  it('limpa o histórico', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.keyboard('2+2{Enter}');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);

    await press(user, 'Limpar histórico');
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByText(/Nenhum cálculo ainda\./)).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.history) ?? '[]')).toEqual([]);
  });

  it('ignora histórico corrompido no localStorage', () => {
    window.localStorage.setItem(STORAGE_KEYS.history, '{quebrado');
    render(<App />);
    expect(screen.getByText(/Nenhum cálculo ainda\./)).toBeInTheDocument();
  });
});

describe('App – tema', () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = 'dark';
  });

  it('alterna entre tema escuro e claro e persiste a escolha', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('dark');

    await press(user, 'Ativar tema claro');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEYS.theme) ?? 'null')).toBe('light');

    await press(user, 'Ativar tema escuro');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('restaura o tema salvo', () => {
    window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify('light'));
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('button', { name: 'Ativar tema escuro' })).toBeInTheDocument();
  });
});
