import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardOverview } from './components/DashboardOverview';
import { NewsManager } from './components/NewsManager';
import { AdManager } from './components/AdManager';
import { LeagueStats } from './components/LeagueStats';
import { LinkManager } from './components/LinkManager';
import { Settings } from './components/Settings';
import { Bell, Search, User } from 'lucide-react';
import { LoginPage } from './components/LoginPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('alex@sportsmedia.com');

  const handleLogin = (email: string) => {
    setAdminEmail(email);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveTab('dashboard');
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'news':
        return <NewsManager />;
      case 'ads':
        return <AdManager />;
      case 'leagues':
        return <LeagueStats />;
      case 'links':
        return <LinkManager />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
            <h2 className="text-4xl font-black uppercase tracking-widest">Coming Soon</h2>
            <p className="text-sm font-medium mt-2">This section is currently under development</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
      
      <main className="flex-1 ml-0 lg:ml-80 px-6 py-8 lg:pr-10 min-h-screen relative">
        {/* Header */}
        <header className="rounded-3xl p-6 md:p-8 flex items-center justify-between mb-12 gap-6 flex-wrap border border-slate-200 bg-white shadow-[0_10px_30px_-18px_rgba(15,23,42,0.12)]">
          <div>
            <h2 className="text-4xl font-black text-slate-900 capitalize tracking-tight">
              {activeTab}
            </h2>
            <p className="text-slate-700 text-xs font-bold uppercase tracking-[0.3em] mt-1">Welcome back, Admin</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Quick search..." 
                className="glass-input pl-10 w-64 text-sm"
              />
            </div>
            
            <button className="glass-button p-3 relative">
              <Bell className="w-5 h-5 text-slate-500" />
              <span className="absolute top-3 right-3 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" />
            </button>

            <div className="flex items-center gap-3 pl-4 border-l border-slate-300/70">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-black text-slate-800">{adminEmail}</div>
                <div className="text-[10px] font-bold text-blue-700 uppercase tracking-widest">Super Admin</div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                <User className="w-6 h-6 text-slate-500" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div>{renderContent()}</div>

        {/* Footer Info */}
        <footer className="mt-20 pt-8 border-t border-slate-200 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-[0.4em]">
          <span>GoalGlass v2.0.0</span>
          <span>&copy; 2024 SPORTSMEDIA GROUP</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-blue-700 transition-colors">Privacy</a>
            <a href="#" className="hover:text-blue-700 transition-colors">Terms</a>
            <a href="#" className="hover:text-blue-700 transition-colors">Support</a>
          </div>
        </footer>
      </main>
    </div>
  );
}
