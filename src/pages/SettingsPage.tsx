import { useState } from 'react';
import { Sliders, Trash2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { AppData, SymptomConfig } from '@/lib/data';

interface SettingsPageProps {
  data: AppData;
  updateSymptom: (id: string, patch: Partial<SymptomConfig>) => void;
  deleteSymptom: (id: string) => void;
}

export function SettingsPage({ data, updateSymptom, deleteSymptom }: SettingsPageProps) {
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div className="min-h-screen p-4 bg-slate-50">
      <h1 className="text-xl font-medium text-slate-900 mb-4">症状管理</h1>

      <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-4 flex items-start gap-2">
        <AlertCircle size={16} className="text-amber-600 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-700">
          当某症状在设定天数内达到设定次数时，首页会显示提醒。阈值由你自己决定，工具不做医学判断。
        </p>
      </div>

      <div className="space-y-3">
        {data.symptoms.map(s => (
          <div key={s.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="font-medium text-slate-900">{s.name}</span>
              </div>
              <button
                onClick={() => deleteSymptom(s.id)}
                className="text-slate-300 hover:text-red-500 p-1"
                aria-label="删除症状"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-600">
              <span>近</span>
              <input
                type="number"
                min={1}
                value={s.thresholdDays}
                onChange={e => updateSymptom(s.id, { thresholdDays: Number(e.target.value) })}
                className="w-14 px-2 py-1 rounded border border-slate-200 text-center"
              />
              <span>天内超过</span>
              <input
                type="number"
                min={0}
                value={s.threshold}
                onChange={e => updateSymptom(s.id, { threshold: Number(e.target.value) })}
                className="w-14 px-2 py-1 rounded border border-slate-200 text-center"
              />
              <span>次提醒</span>
            </div>
          </div>
        ))}
      </div>

      {data.symptoms.length === 0 && (
        <div className="text-center py-12 text-slate-400 text-sm">
          还没有症状，去首页记录时自动创建
        </div>
      )}
    </div>
  );
}
