import type { HistoryItem } from '../types/calculator';

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export function HistoryPanel({ history, onSelect, onClear }: HistoryPanelProps) {
  return (
    <aside className="history" aria-labelledby="history-title">
      <div className="history__header">
        <h2 id="history-title" className="history__title">
          Histórico
          {history.length > 0 && <span className="history__count">{history.length}</span>}
        </h2>
        <button
          type="button"
          className="history__clear"
          onClick={onClear}
          disabled={history.length === 0}
          aria-label="Limpar histórico"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
          </svg>
          Limpar
        </button>
      </div>

      {history.length === 0 ? (
        <p className="history__empty">
          Nenhum cálculo ainda.
          <br />
          Os resultados aparecerão aqui.
        </p>
      ) : (
        <ol className="history__list" aria-label="Cálculos anteriores">
          {history.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="history__item"
                onClick={() => onSelect(item)}
                onMouseDown={(event) => event.preventDefault()}
                aria-label={`${item.expression} ${item.result}. Usar resultado ${item.result}`}
              >
                <span className="history__expression">{item.expression}</span>
                <span className="history__result">{item.result}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
