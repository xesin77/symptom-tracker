import { format, isAfter, subDays, parseISO } from 'date-fns';
import type { RecordEntry, SymptomConfig } from '../lib/data';

export function formatDateTime(iso: string) {
  return format(parseISO(iso), 'MM/dd HH:mm');
}

export function formatDate(iso: string) {
  return format(parseISO(iso), 'yyyy-MM-dd');
}

export function severityText(severity: string) {
  switch (severity) {
    case 'mild': return '轻微';
    case 'moderate': return '中等';
    case 'severe': return '严重';
    default: return '轻微';
  }
}

export function severityColor(severity: string) {
  switch (severity) {
    case 'mild': return 'bg-green-100 text-green-700';
    case 'moderate': return 'bg-amber-100 text-amber-700';
    case 'severe': return 'bg-red-100 text-red-700';
    default: return 'bg-gray-100 text-gray-700';
  }
}

export function countRecordsBySymptom(records: RecordEntry[], days: number) {
  const cutoff = subDays(new Date(), days);
  const counts: Record<string, number> = {};
  records.forEach(r => {
    if (isAfter(parseISO(r.createdAt), cutoff)) {
      counts[r.symptomId] = (counts[r.symptomId] || 0) + 1;
    }
  });
  return counts;
}

export function getAlerts(records: RecordEntry[], symptoms: SymptomConfig[]) {
  return symptoms
    .filter(s => s.threshold > 0)
    .map(s => {
      const count = countRecordsBySymptom(records, s.thresholdDays)[s.id] || 0;
      return { ...s, count, triggered: count >= s.threshold };
    })
    .filter(s => s.triggered);
}

export interface ChartPoint {
  date: string;
  label: string;
  [symptomId: string]: number | string;
}

export function buildTrendData(records: RecordEntry[], days: number): ChartPoint[] {
  const end = new Date();
  const points: ChartPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(end, i);
    const key = format(date, 'yyyy-MM-dd');
    const label = format(date, 'MM/dd');
    points.push({ date: key, label });
  }

  records.forEach(r => {
    const d = format(parseISO(r.createdAt), 'yyyy-MM-dd');
    const point = points.find(p => p.date === d);
    if (point) {
      point[r.symptomId] = (point[r.symptomId] as number || 0) + 1;
    }
  });

  return points;
}

export function groupRecordsByDate(records: RecordEntry[]) {
  const groups: Record<string, RecordEntry[]> = {};
  records.forEach(r => {
    const d = format(parseISO(r.createdAt), 'yyyy-MM-dd');
    if (!groups[d]) groups[d] = [];
    groups[d].push(r);
  });
  return groups;
}
