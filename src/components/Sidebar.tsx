import { LayoutDashboard, Newspaper, Megaphone, Trophy, Settings, LogOut, Globe } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'news', label: 'News Content', icon: Newspaper },
  { id: 'links', label: 'News Sources', icon: Globe },
  { id: 'ads', label: 'Ad Banners', icon: Megaphone },
  { id: 'leagues', label: 'League Stats', icon: Trophy },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ activeTab, setActiveTab, onLogout }: SidebarProps) {
  return (
    <aside className="w-[calc(100%-2rem)] lg:w-72 lg:h-[calc(100vh-2rem)] lg:fixed left-4 top-4 m-4 lg:m-0 p-5 lg:p-6 flex flex-col gap-5 lg:gap-8 z-50 rounded-3xl border border-slate-200 bg-white shadow-[0_20px_48px_-26px_rgba(15,23,42,0.12)]">
      <div className="flex items-center gap-3 px-2">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center border border-blue-200 bg-gradient-to-br from-blue-500 to-cyan-500 shadow-[0_18px_30px_-18px_rgba(59,130,246,0.55)]">
          <Trophy className="text-white w-7 h-7" />
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900 leading-none">
            GOALGLASS
          </h1>
          <span className="text-[10px] font-black text-blue-700 tracking-[0.3em] uppercase">Control Hub</span>
        </div>
      </div>

      <nav className="flex-1 flex lg:flex-col gap-2 bg-slate-50 rounded-[1.6rem] border border-slate-200 p-3 overflow-x-auto">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              'shrink-0 flex items-center gap-3 px-3.5 py-3.5 rounded-2xl transition-all group relative font-bold text-[11px] tracking-[0.16em] uppercase',
              activeTab === item.id
                ? 'bg-blue-600 text-white border border-blue-600 shadow-[0_12px_24px_-18px_rgba(37,99,235,0.7)]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent'
            )}
          >
            {activeTab === item.id && (
              <div className="absolute inset-0 rounded-2xl border border-blue-400/40" />
            )}
            <span
              className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center border transition-all',
                activeTab === item.id
                  ? 'border-blue-300/60 bg-blue-500/30 text-white'
                  : 'border-slate-200 bg-white text-slate-500 group-hover:text-slate-800'
              )}
            >
              <item.icon className="w-[18px] h-[18px] transition-transform group-hover:scale-110" />
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <button
        onClick={onLogout}
        className="hidden lg:flex items-center gap-3 px-5 py-4 rounded-2xl text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-all mt-auto font-bold text-sm uppercase tracking-wide border border-slate-200 bg-white"
      >
        <LogOut className="w-5 h-5" />
        <span>Logout</span>
      </button>
    </aside>
  );
}
