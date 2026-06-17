import { useState } from 'react';
import { Trash2, Filter } from 'lucide-react';
import { formatDateTime, severityText, severityColor, groupRecordsByDate } from '@/lib/utils';
import { cn } from '@/lib/cn';
import type { AppData } from '@/lib/data';

interface TimelinePageProps {
  data: AppData;
  deleteRecord: (id: string) => void;
}

export function TimelinePage({ data, deleteRecord }: TimelinePageProps) {
  const [filterId, setFilterId] = useState<string | 'all'>('all');
  const filtered = filterId === 'all' ? data.records : data.records.filter(r => r.symptomId === filterId);
  const groups = groupRecordsByDate(filtered);
  const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

  return (
    <div className="min-h-screen p-4 bg-slate-50">
      <h1 className="text-xl font-medium text-slate-900 mb-4">时间轴日志</h1>

      <div className="flex items-center gap-2 mb-4 overflow-auto pb-1">
        <div className="flex items-center text-slate-400 text-xs">
          <Filter size={14} className="mr-1" />
          筛选
        </div>
        <button
          onClick={() => setFilterId('all')}
          className={cn(
            'px-3 py-1 rounded-full text-xs whitespace-nowrap border',
            filterId === 'all' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-600 border-slate-200'
          )}
        >
          全部
        </button>
        {data.symptoms.map(s => (
          <button
            key={s.id}
            onClick={() => setFilterId(s.id)}
            className={cn(
              'px-3 py-1 rounded-full text-xs whitespace-nowrap border',
              filterId === s.id ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-600 border-slate-200'
            )}
          >
            {s.name}
          </button>
        ))}
      </div>

      {sortedDates.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">没有符合条件的记录</div>
      ) : (
        <div className="space-y-4">
          {sortedDates.map(date => (
            <div key={date}>
              <p className="text-xs text-slate-400 mb-2 sticky top-0 bg-slate-50 py-1">{date}</p>
              <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 space-y-3">
                {groups[date].map(r => {
                  const symptom = data.symptoms.find(s => s.id === r.symptomId);
                  return (
                    <div key={r.id} className="flex items-start justify-between py-2 border-b border-slate-50 last:border-0">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-slate-900">{symptom?.name || '未知症状'}</span>
                          <span className={cn('px-2 py-0.5 rounded text-xs', severityColor(r.severity))}>
                            {severityText(r.severity)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{formatDateTime(r.createdAt)}</p>
                        {r.note && <p className="text-sm text-slate-600 mt-1">{r.note}</p>}
                      </div>
                      <button
                        onClick={() => deleteRecord(r.id)}
                        className="text-slate-300 hover:text-red-500 p-2"
                        aria-label="删除"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
