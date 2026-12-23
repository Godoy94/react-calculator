import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import type { CalculatorAction, HistoryItem } from '../types/calculator';
import { calculatorReducer, initialState } from '../utils/calculatorEngine';
import { addHistoryItem, createHistoryItem, isHistoryList } from '../utils/history';
import { STORAGE_KEYS } from '../utils/storage';
import { useLocalStorage } from './useLocalStorage';

/** Orquestra o reducer da calculadora e o histórico persistente. */
export function useCalculator() {
  const [state, dispatch] = useReducer(calculatorReducer, initialState);
  const [history, setHistory] = useLocalStorage<HistoryItem[]>(STORAGE_KEYS.history, [], isHistoryList);
  const lastRecordedId = useRef(0);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const completed = state.completed;
    if (!completed || completed.id === lastRecordedId.current) return;
    lastRecordedId.current = completed.id;
    setHistory((previous) => addHistoryItem(previous, createHistoryItem(completed)));
  }, [state.completed, setHistory]);

  const run = useCallback((action: CalculatorAction) => {
    dispatch(action);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setAnnouncement('Histórico limpo');
  }, [setHistory]);

  const reuseHistoryItem = useCallback((item: HistoryItem) => {
    dispatch({ type: 'loadValue', value: item.value });
    setAnnouncement(`Resultado ${item.result} carregado na calculadora`);
  }, []);

  return { state, history, run, clearHistory, reuseHistoryItem, announcement };
}
