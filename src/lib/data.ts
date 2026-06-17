export type Severity = 'mild' | 'moderate' | 'severe';

export interface RecordEntry {
  id: string;
  symptomId: string;
  createdAt: string;
  severity: Severity;
  note?: string;
  tag?: string;
}

export interface SymptomConfig {
  id: string;
  name: string;
  color: string;
  threshold: number;
  thresholdDays: number;
  tag?: string;
}

export interface AppData {
  symptoms: SymptomConfig[];
  records: RecordEntry[];
  onboarded: boolean;
}

const STORAGE_KEY = 'symptom-tracker-v1';

const COLORS = [
  '#14b8a6', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#6366f1'
];

export function getDefaultData(): AppData {
  return { symptoms: [], records: [], onboarded: false };
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return { ...getDefaultData(), ...parsed };
  } catch {
    return getDefaultData();
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function pickColor(index: number): string {
  return COLORS[index % COLORS.length];
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
