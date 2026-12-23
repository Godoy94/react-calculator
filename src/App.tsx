import { Calculator } from './components/Calculator';
import { HistoryPanel } from './components/HistoryPanel';
import { ThemeToggle } from './components/ThemeToggle';
import { useCalculator } from './hooks/useCalculator';
import { useKeyboard } from './hooks/useKeyboard';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const { state, history, run, clearHistory, reuseHistoryItem, announcement } = useCalculator();
  const { theme, toggleTheme } = useTheme();
  useKeyboard(run);

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__brand">
          <span className="app__logo" aria-hidden="true">
            =
          </span>
          <div>
            <h1 className="app__title">Calculadora</h1>
            <p className="app__subtitle">Histórico, memória e atalhos de teclado</p>
          </div>
        </div>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      <main className="app__layout">
        <Calculator state={state} dispatch={run} />
        <HistoryPanel history={history} onSelect={reuseHistoryItem} onClear={clearHistory} />
      </main>

      <footer className="app__footer">
        <p className="shortcut-hint">
          <span>Atalhos:</span> <kbd>0–9</kbd> <kbd>+</kbd> <kbd>−</kbd> <kbd>*</kbd> <kbd>/</kbd>{' '}
          <kbd>Enter</kbd> calcular <kbd>Backspace</kbd> apagar <kbd>Esc</kbd> limpar <kbd>,</kbd>{' '}
          <kbd>.</kbd> decimal
        </p>
        <p className="app__credit">Feito por Gustavo Godoy · React + TypeScript + Vite</p>
      </footer>

      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}
