import { useState } from 'react';
import { Printer, ChevronDown, ChevronUp, Settings } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { formatDate, severityText } from '@/lib/utils';
import { cn } from '@/lib/cn';
import type { AppData, Severity } from '@/lib/data';

type Range = 7 | 30 | 90;

interface ReportPageProps {
  data: AppData;
}

export function ReportPage({ data }: ReportPageProps) {
  const [range, setRange] = useState<Range>(30);
  const [showPreview, setShowPreview] = useState(false);
  const start = subDays(new Date(), range);
  const records = data.records.filter(r => new Date(r.createdAt) >= start);
  const groups: Record<string, { severity: Severity; count: number; notes: string[] }> = {};
  records.forEach(r => {
    const name = data.symptoms.find(s => s.id === r.symptomId)?.name || '未知症状';
    if (!groups[name]) groups[name] = { severity: r.severity, count: 0, notes: [] };
    groups[name].count += 1;
    if (r.note) groups[name].notes.push(r.note);
  });

  const handlePrint = () => setShowPreview(true);

  return (
    <div className="min-h-screen p-4 bg-slate-50">
      <h1 className="text-xl font-medium text-slate-900 mb-4">就医报告</h1>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <p className="text-sm text-slate-500 mb-3">选择时间范围</p>
        <div className="flex gap-2">
          {[7, 30, 90].map(d => (
            <button
              key={d}
              onClick={() => setRange(d as Range)}
              className={cn(
                'flex-1 py-2 rounded-xl text-sm border transition-colors',
                range === d ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-600 border-slate-200'
              )}
            >
              近 {d} 天
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <p className="text-sm text-slate-500 mb-2">统计概览</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-xs text-slate-400">症状种类</p>
            <p className="text-xl font-medium text-slate-900">{Object.keys(groups).length}</p>
          </div>
          <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-xs text-slate-400">总记录数</p>
            <p className="text-xl font-medium text-slate-900">{records.length}</p>
          </div>
        </div>
      </div>

      <button
        onClick={handlePrint}
        className="w-full py-3 rounded-xl bg-primary-600 text-white font-medium flex items-center justify-center gap-2 mb-4"
      >
        <Printer size={18} />
        打印 / 另存 PDF
      </button>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-3 text-slate-500">
          <Settings size={16} />
          <span className="text-sm">提示：请在打印对话框选择「另存为 PDF」</span>
        </div>
      </div>

      {showPreview && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex flex-col justify-end">
          <div className="bg-white rounded-t-2xl p-4 h-[85vh] overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-slate-900">报告预览</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="text-slate-400 px-2"
              >
                关闭
              </button>
            </div>
            <div id="printable-report" className="bg-white p-4 border border-slate-200 rounded-xl">
              <div className="text-center mb-6">
                <h2 className="text-xl font-medium text-slate-900">身体症状记录摘要</h2>
                <p className="text-sm text-slate-500 mt-1">
                  {format(start, 'yyyy-MM-dd')} 至 {format(new Date(), 'yyyy-MM-dd')}
                </p>
              </div>

              <div className="mb-6">
                <p className="text-sm font-medium text-slate-900 mb-2">症状汇总</p>
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="text-left py-2">症状</th>
                      <th className="text-left py-2">次数</th>
                      <th className="text-left py-2">最高严重程度</th>
                      <th className="text-left py-2">备注</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(groups).map(([name, info]) => (
                      <tr key={name} className="border-b border-slate-100">
                        <td className="py-2">{name}</td>
                        <td className="py-2">{info.count}</td>
                        <td className="py-2">{severityText(info.severity)}</td>
                        <td className="py-2 text-slate-500">{info.notes.slice(0, 2).join('；')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-900 mb-2">详细记录</p>
                <div className="space-y-2 text-sm">
                  {records.map(r => {
                    const name = data.symptoms.find(s => s.id === r.symptomId)?.name || '未知症状';
                    return (
                      <div key={r.id} className="flex gap-2 py-1 border-b border-slate-50">
                        <span className="text-slate-400 w-24 shrink-0">{formatDate(r.createdAt)}</span>
                        <span className="font-medium w-20 shrink-0">{name}</span>
                        <span className="text-slate-500 w-16 shrink-0">{severityText(r.severity)}</span>
                        <span className="text-slate-600">{r.note || ''}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs text-slate-400 mt-6 text-center">
                本报告由「身体日志」生成，仅供个人参考，不能替代专业医疗诊断。
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full mt-4 py-3 rounded-xl bg-slate-900 text-white font-medium flex items-center justify-center gap-2"
            >
              <Printer size={18} />
              确认打印 / 保存 PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
