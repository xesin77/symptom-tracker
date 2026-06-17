import { useState } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import { RecordDrawer } from '@/components/RecordDrawer';
import { formatDateTime, severityText, severityColor, getAlerts } from '@/lib/utils';
import { cn } from '@/lib/cn';
import type { AppData } from '@/lib/data';

interface HomePageProps {
  data: AppData;
  addRecord: (payload: Omit<import('@/lib/data').RecordEntry, 'id' | 'createdAt'>) => void;
  addSymptom: (name: string) => import('@/lib/data').SymptomConfig | undefined;
  setOnboarded: (v: boolean) => void;
}

export function HomePage({ data, addRecord, addSymptom, setOnboarded }: HomePageProps) {
  const [showOnboard, setShowOnboard] = useState(!data.onboarded);
  const [welcomeName, setWelcomeName] = useState('');

  const alerts = getAlerts(data.records, data.symptoms);
  const recent = data.records.slice(0, 5);

  const finishOnboard = () => {
    if (welcomeName.trim()) {
      addSymptom(welcomeName.trim());
    }
    setOnboarded(true);
    setShowOnboard(false);
  };

  return (
    <div className="min-h-screen p-4 bg-slate-50">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-medium text-slate-900">身体日志</h1>
        <span className="text-xs text-slate-400">记录 · 觉察 · 就医</span>
      </div>

      {alerts.length > 0 && (
        <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl">
          <div className="flex items-center gap-2 text-red-700 font-medium mb-1">
            <AlertTriangle size={16} />
            <span>频率预警</span>
          </div>
          <p className="text-sm text-red-600">
            {alerts.map(a => `「${a.name}」近${a.thresholdDays}天已记录${a.count}次`).join('；')}
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-4">
        <p className="text-sm text-slate-500 mb-4">最近一次记录</p>
        {recent[0] ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium text-slate-900">
                {data.symptoms.find(s => s.id === recent[0].symptomId)?.name || '未知症状'}
              </p>
              <p className="text-sm text-slate-400">{formatDateTime(recent[0].createdAt)}</p>
            </div>
            <span className={cn('px-2 py-1 rounded-md text-xs', severityColor(recent[0].severity))}>
              {severityText(recent[0].severity)}
            </span>
          </div>
        ) : (
          <p className="text-slate-400 text-sm">还没有记录，点击下方按钮开始</p>
        )}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-slate-900">最近记录</p>
          <span className="text-xs text-slate-400">共 {data.records.length} 条</span>
        </div>
        {recent.length > 0 ? (
          <div className="space-y-3">
            {recent.map(r => {
              const symptom = data.symptoms.find(s => s.id === r.symptomId);
              return (
                <div key={r.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{symptom?.name || '未知症状'}</p>
                    <p className="text-xs text-slate-400">{formatDateTime(r.createdAt)}</p>
                  </div>
                  <span className={cn('px-2 py-0.5 rounded text-xs', severityColor(r.severity))}>
                    {severityText(r.severity)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-400 py-4 text-center">暂无记录</p>
        )}
      </div>

      <RecordDrawer symptoms={data.symptoms} onAddSymptom={addSymptom} onRecord={addRecord} />

      {showOnboard && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mb-4">
              <Plus className="text-primary-600" size={24} />
            </div>
            <h2 className="text-lg font-medium text-slate-900 mb-2">欢迎来到身体日志</h2>
            <p className="text-sm text-slate-500 mb-4">
              你最近注意到的一个身体异常是什么？例如：牙龈出血、头痛、失眠。
            </p>
            <input
              value={welcomeName}
              onChange={e => setWelcomeName(e.target.value)}
              placeholder="输入一个症状名称"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-primary-500 mb-4"
              autoFocus
            />
            <button
              onClick={finishOnboard}
              className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium"
            >
              开始记录
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
