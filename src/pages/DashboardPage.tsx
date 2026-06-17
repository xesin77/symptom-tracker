import { useState } from 'react';
import { TrendingUp, Calendar } from 'lucide-react';
import { countRecordsBySymptom, buildTrendData } from '@/lib/utils';
import { cn } from '@/lib/cn';
import type { AppData } from '@/lib/data';

type Range = 7 | 30 | 90;

interface DashboardPageProps {
  data: AppData;
}

export function DashboardPage({ data }: DashboardPageProps) {
  const [range, setRange] = useState<Range>(7);
  const counts = countRecordsBySymptom(data.records, range);
  const chartData = buildTrendData(data.records, range);
  const sortedSymptoms = [...data.symptoms].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));

  const maxCount = Math.max(1, ...chartData.flatMap(p => data.symptoms.map(s => (p[s.id] as number) || 0)));

  return (
    <div className="min-h-screen p-4 bg-slate-50">
      <h1 className="text-xl font-medium text-slate-900 mb-4">频率看板</h1>

      <div className="flex gap-2 mb-4">
        {[7, 30, 90].map((d) => (
          <button
            key={d}
            onClick={() => setRange(d as Range)}
            className={cn(
              'flex-1 py-2 rounded-xl text-sm border transition-colors',
              range === d ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-600 border-slate-200'
            )}
          >
            {d === 7 ? '近 7 天' : d === 30 ? '近 30 天' : '近 90 天'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={18} className="text-primary-600" />
          <p className="text-sm font-medium text-slate-900">症状趋势</p>
        </div>
        {data.symptoms.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">暂无数据，先去记录症状</p>
        ) : (
          <div className="h-64">
            <svg viewBox="0 0 340 180" className="w-full h-full">
              <g transform="translate(32, 12)">
                {Array.from({ length: 5 }).map((_, i) => (
                  <line
                    key={i}
                    x1={0}
                    x2={300}
                    y1={i * 36}
                    y2={i * 36}
                    stroke="#e2e8f0"
                    strokeWidth={0.5}
                  />
                ))}
                {data.symptoms.map(s => {
                  const points = chartData
                    .map((p, i) => {
                      const x = (i / (chartData.length - 1)) * 300;
                      const y = 144 - ((p[s.id] as number || 0) / maxCount) * 144;
                      return `${x},${y}`;
                    })
                    .join(' ');
                  return (
                    <g key={s.id}>
                      <polyline
                        fill="none"
                        stroke={s.color}
                        strokeWidth={2}
                        points={points}
                      />
                      {chartData.map((p, i) => {
                        const x = (i / (chartData.length - 1)) * 300;
                        const y = 144 - ((p[s.id] as number || 0) / maxCount) * 144;
                        return (
                          <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r={2}
                            fill={s.color}
                          />
                        );
                      })}
                    </g>
                  );
                })}
              </g>
              <g transform="translate(32, 160)">
                {chartData.filter((_, i) => i % Math.max(1, Math.floor(chartData.length / 6)) === 0).map((p, i) => (
                  <text
                    key={i}
                    x={(i * Math.floor(chartData.length / 6) / (chartData.length - 1)) * 300}
                    y={0}
                    fontSize={9}
                    fill="#94a3b8"
                    textAnchor="middle"
                  >
                    {p.label}
                  </text>
                ))}
              </g>
            </svg>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <Calendar size={18} className="text-primary-600" />
          <p className="text-sm font-medium text-slate-900">频率排行</p>
        </div>
        {sortedSymptoms.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">暂无症状数据</p>
        ) : (
          <div className="space-y-3">
            {sortedSymptoms.map(s => {
              const count = counts[s.id] || 0;
              return (
                <div key={s.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-sm text-slate-700">{s.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.min((count / range) * 100, 100)}%`, backgroundColor: s.color }}
                      />
                    </div>
                    <span className="text-sm font-medium text-slate-900 w-6 text-right">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
