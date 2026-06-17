import { Home, BarChart3, List, FileText } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';

const navItems = [
  { path: '/', icon: Home, label: '记录' },
  { path: '/timeline', icon: List, label: '日志' },
  { path: '/dashboard', icon: BarChart3, label: '看板' },
  { path: '/report', icon: FileText, label: '报告' },
];

export function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-area-bottom">
      <div className="max-w-md mx-auto flex justify-around items-center h-16">
        {navItems.map(item => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              'flex flex-col items-center justify-center gap-1 w-full h-full text-xs transition-colors',
              pathname === item.path ? 'text-primary-600' : 'text-slate-400'
            )}
          >
            <item.icon size={20} strokeWidth={2} />
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
