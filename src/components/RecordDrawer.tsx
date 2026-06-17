import { useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { RecordEntry, Severity, SymptomConfig } from '@/lib/data';

interface RecordDrawerProps {
  symptoms: SymptomConfig[];
  onAddSymptom: (name: string) => SymptomConfig | undefined;
  onRecord: (payload: Omit<RecordEntry, 'id' | 'createdAt'>) => void;
}

const severities: { value: Severity; label: string; color: string }[] = [
  { value: 'mild', label: '轻微', color: 'bg-green-100 text-green-700 border-green-200' },
  { value: 'moderate', label: '中等', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  { value: 'severe', label: '严重', color: 'bg-red-100 text-red-700 border-red-200' },
];

export function RecordDrawer({ symptoms, onAddSymptom, onRecord }: RecordDrawerProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<SymptomConfig | null>(null);
  const [severity, setSeverity] = useState<Severity>('mild');
  const [note, setNote] = useState('');
  const [newName, setNewName] = useState('');
  const [customOpen, setCustomOpen] = useState(false);

  const reset = () => {
    setSelected(null);
    setSeverity('mild');
    setNote('');
    setNewName('');
    setCustomOpen(false);
  };

  const handleOpen = () => {
    reset();
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = () => {
    const target = selected;
    if (!target) return;
    onRecord({ symptomId: target.id, severity, note: note.trim() || undefined });
    handleClose();
  };

  const handleCreateCustom = () => {
    const name = newName.trim();
    if (!name) return;
    const created = onAddSymptom(name);
    if (created) {
      setSelected(created);
      setCustomOpen(false);
    }
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="fixed bottom-24 right-4 z-40 w-14 h-14 rounded-full bg-primary-600 text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        aria-label="记录症状"
      >
        <Plus size={28} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex flex-col justify-end">
          <div className="bg-white rounded-t-2xl p-4 pb-8 max-h-[85vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-slate-900">记录症状</h3>
              <button onClick={handleClose} className="text-slate-400 px-2">取消</button>
            </div>

            <div className="mb-4">
              <p className="text-sm text-slate-500 mb-2">选择症状</p>
              <div className="flex flex-wrap gap-2">
                {symptoms.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setSelected(s)}
                    className={cn(
                      'px-3 py-1.5 rounded-full text-sm border transition-colors',
                      selected?.id === s.id
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    )}
                  >
                    {s.name}
                  </button>
                ))}
                <button
                  onClick={() => setCustomOpen(true)}
                  className="px-3 py-1.5 rounded-full text-sm border border-dashed border-slate-300 text-slate-500"
                >
                  + 新建
                </button>
              </div>
            </div>

            {customOpen && (
              <div className="mb-4 p-3 bg-slate-50 rounded-xl">
                <p className="text-sm text-slate-500 mb-2">新建症状名称</p>
                <div className="flex gap-2">
                  <input
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="例如：牙龈出血"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-primary-500"
                    autoFocus
                  />
                  <button
                    onClick={handleCreateCustom}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm"
                  >
                    添加
                  </button>
                </div>
              </div>
            )}

            <div className="mb-4">
              <p className="text-sm text-slate-500 mb-2">严重程度</p>
              <div className="flex gap-2">
                {severities.map(s => (
                  <button
                    key={s.value}
                    onClick={() => setSeverity(s.value)}
                    className={cn(
                      'flex-1 py-2 rounded-lg text-sm border transition-colors',
                      severity === s.value ? s.color : 'bg-white border-slate-200 text-slate-600'
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <p className="text-sm text-slate-500 mb-2">备注（可选）</p>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="记录触发场景、持续时间等"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-primary-500 min-h-[80px]"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={!selected}
              className={cn(
                'w-full py-3 rounded-xl text-white font-medium transition-colors',
                selected ? 'bg-primary-600' : 'bg-slate-300 cursor-not-allowed'
              )}
            >
              保存记录
            </button>
          </div>
        </div>
      )}
    </>
  );
}
