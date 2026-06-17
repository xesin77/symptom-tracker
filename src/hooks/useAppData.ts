import { useState, useEffect, useCallback } from 'react';
import type { AppData, RecordEntry, SymptomConfig } from '../lib/data';
import { loadData, saveData, generateId, pickColor } from '../lib/data';

export function useAppData() {
  const [data, setData] = useState<AppData>(() => loadData());

  useEffect(() => {
    saveData(data);
  }, [data]);

  const addRecord = useCallback((payload: Omit<RecordEntry, 'id' | 'createdAt'>) => {
    const entry: RecordEntry = {
      ...payload,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setData(prev => ({ ...prev, records: [entry, ...prev.records] }));
    return entry;
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setData(prev => ({ ...prev, records: prev.records.filter(r => r.id !== id) }));
  }, []);

  const addSymptom = useCallback((name: string) => {
    const exists = data.symptoms.find(s => s.name.trim() === name.trim());
    if (exists) return exists;

    const symptom: SymptomConfig = {
      id: generateId(),
      name: name.trim(),
      color: pickColor(data.symptoms.length),
      threshold: 0,
      thresholdDays: 7,
    };
    setData(prev => ({ ...prev, symptoms: [...prev.symptoms, symptom] }));
    return symptom;
  }, [data.symptoms.length]);

  const updateSymptom = useCallback((id: string, patch: Partial<SymptomConfig>) => {
    setData(prev => ({
      ...prev,
      symptoms: prev.symptoms.map(s => s.id === id ? { ...s, ...patch } : s),
    }));
  }, []);

  const deleteSymptom = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      symptoms: prev.symptoms.filter(s => s.id !== id),
      records: prev.records.filter(r => r.symptomId !== id),
    }));
  }, []);

  const setOnboarded = useCallback((value: boolean) => {
    setData(prev => ({ ...prev, onboarded: value }));
  }, []);

  return {
    data,
    addRecord,
    deleteRecord,
    addSymptom,
    updateSymptom,
    deleteSymptom,
    setOnboarded,
  };
}
