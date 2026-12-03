import React, { useState, useEffect, createContext, useContext } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import BackgroundEffect from './components/BackgroundEffect';
import AuthLayout from './components/AuthLayout';
import UploadArea from './components/UploadArea';
import TransactionEditor from './components/TransactionEditor';
import Dashboard from './components/Dashboard';
import {
  Droplets, Sparkles, Calendar, Sun, Moon,
  LayoutDashboard, ScanLine, Settings, LogOut, User,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/* ══════════════════════════════════════════════════════════
   THEME CONTEXT
══════════════════════════════════════════════════════════ */
export const ThemeContext = createContext({ theme: 'dark', toggleTheme: () => { } });
export const useTheme = () => useContext(ThemeContext);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('liquitrack_theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#070d1f' : '#e8edf5');
    }
    localStorage.setItem('liquitrack_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

/* ══════════════════════════════════════════════════════════
   TABS
══════════════════════════════════════════════════════════ */
const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'upload', label: 'Scan', icon: ScanLine },
  { id: 'settings', label: 'Settings', icon: Settings },
];

/* ══════════════════════════════════════════════════════════
   SETTINGS PANEL
══════════════════════════════════════════════════════════ */
function SettingsPanel() {
  const { user, logout, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState(user?.name || '');
  const [budget, setBudget] = useState(user?.monthlyBudget || 10000);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setBudget(user?.monthlyBudget || 10000);
  }, [user]);

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(name, user?.phone || '', budget);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto flex flex-col gap-5"
    >
      {/* Profile card */}
      <div className="glass-panel rounded-[24px] p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5 min-w-0">
          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)' }}>
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{user?.name || 'LiquiTrack User'}</p>
            <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>📱 +91 {user?.phone}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Display name</label>
            <input className="glass-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>Monthly budget (₹)</label>
            <input className="glass-input" type="number" value={budget} onChange={e => setBudget(Number(e.target.value))} min={0} />
          </div>
          <button type="submit" className="btn-primary">
            {saved ? '✓ Saved!' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Theme toggle */}
      <div className="glass-panel rounded-[24px] p-5 flex items-center justify-between">
        <div>
          <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Appearance</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
            {theme === 'dark' ? 'Dark mode active' : 'Light mode active'}
          </p>
        </div>
        <motion.button
          onClick={toggleTheme}
          whileTap={{ scale: 0.88 }}
          whileHover={{ scale: 1.06 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18 }}
          className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-primary))', boxShadow: '0 4px 16px rgba(139,92,246,0.35)' }}
        >
          <AnimatePresence mode="wait">
            {theme === 'dark' ? (
              <motion.span key="sun" initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 60, opacity: 0 }} transition={{ duration: 0.2 }}>
                <Sun className="w-5 h-5 text-white" />
              </motion.span>
            ) : (
              <motion.span key="moon" initial={{ rotate: 60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -60, opacity: 0 }} transition={{ duration: 0.2 }}>
                <Moon className="w-5 h-5 text-white" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Logout */}
      <button
        onClick={logout}
        className="btn-glass rounded-[18px] py-3 flex items-center justify-center gap-2 text-rose-400 border-rose-400/20"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN APP (authenticated)
══════════════════════════════════════════════════════════ */
function MainApp() {
  const { user, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expenses, setExpenses] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [scannedTransaction, setScannedTransaction] = useState(null);

  // Load user data
  useEffect(() => {
    if (user) {
      try {
        const saved = localStorage.getItem(`liquitrack_expenses_${user.id}`);
        setExpenses(saved ? JSON.parse(saved) : []);
        const savedCats = localStorage.getItem(`liquitrack_categories_${user.id}`);
        setCustomCategories(savedCats ? JSON.parse(savedCats) : []);
      } catch { setExpenses([]); setCustomCategories([]); }
    } else {
      setExpenses([]);
      setCustomCategories([]);
    }
  }, [user]);

  const saveExpenses = (updated) => {
    if (!user) return;
    localStorage.setItem(`liquitrack_expenses_${user.id}`, JSON.stringify(updated));
    setExpenses(updated);
    import('canvas-confetti').then(m => m.default({ particleCount: 45, spread: 55, origin: { y: 0.8 }, colors: ['#a855f7', '#06b6d4', '#ec4899'] })).catch(() => { });
  };

  const handleAddExpense = (e) => saveExpenses([e, ...expenses]);
  const handleDeleteExpense = (id) => saveExpenses(expenses.filter(x => x.id !== id));
  const handleAddCustomCategory = (cat) => {
    if (!user) return;
    const updated = [...customCategories, cat];
    localStorage.setItem(`liquitrack_categories_${user.id}`, JSON.stringify(updated));
    setCustomCategories(updated);
  };
  const handleScanComplete = (data) => { setScannedTransaction(data); setActiveTab('dashboard'); };
  const handleSaveScanned = (t) => {
    handleAddExpense({ ...t, id: Math.random().toString(36).substr(2, 9) });
    setScannedTransaction(null);
  };

  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <BackgroundEffect />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-4">
          <div className="relative w-16 h-16">
            <div className="w-16 h-16 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />
            </div>
          </div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Loading LiquiTrack…</p>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return <AuthLayout />;
  }

  // ── Tab content renderer ─────────────────────────────────────
  const renderTab = () => {
    switch (activeTab) {
      case 'upload':
        return (
          <motion.div key="upload" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="glass-panel rounded-[24px] p-4 sm:p-6">
            <UploadArea onScanComplete={handleScanComplete} />
          </motion.div>
        );
      case 'settings':
        return (
          <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <SettingsPanel />
          </motion.div>
        );
      default:
        return (
          <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <Dashboard
              expenses={expenses}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
              customCategories={customCategories}
              onAddCustomCategory={handleAddCustomCategory}
            />
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-[100dvh] relative flex flex-col">
      <BackgroundEffect />

      {/* ── Top Navbar ─────────────────────────────────────── */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="sticky top-0 z-40 glass-nav px-3 sm:px-4 md:px-8 border-b border-white/10"
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-2 h-14 sm:h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', boxShadow: '0 0 18px rgba(139,92,246,0.4)' }}>
              <Droplets className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-base sm:text-lg tracking-tight gradient-text whitespace-nowrap">LiquiTrack</span>
          </div>

          {/* Desktop nav tabs */}
          <nav className="hidden md:flex items-center gap-1 shrink-0">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer"
                  style={{
                    background: active ? 'rgba(139,92,246,0.15)' : 'transparent',
                    color: active ? 'var(--accent-violet)' : 'var(--text-secondary)',
                    border: active ? '1px solid rgba(139,92,246,0.25)' : '1px solid transparent',
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </motion.button>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Date */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium glass-pill whitespace-nowrap">
              <Calendar className="w-3 h-3 shrink-0" style={{ color: 'var(--text-tertiary)' }} />
              <span style={{ color: 'var(--text-secondary)' }}>{todayStr}</span>
            </div>

            {/* Theme toggle */}
            <motion.button
              onClick={toggleTheme}
              whileTap={{ scale: 0.88 }}
              whileHover={{ scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className="w-9 h-9 rounded-xl flex items-center justify-center glass-card shrink-0 cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
            >
              <AnimatePresence mode="wait">
                {theme === 'dark' ? (
                  <motion.span key="sun" initial={{ rotate: -40, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 40, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <Sun className="w-4 h-4" style={{ color: 'var(--accent-violet)' }} />
                  </motion.span>
                ) : (
                  <motion.span key="moon" initial={{ rotate: 40, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -40, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <Moon className="w-4 h-4" style={{ color: 'var(--accent-violet)' }} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* ── Main content ────────────────────────────────────── */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-3 sm:px-4 md:px-8 py-4 sm:py-6 pb-28 md:pb-8">
        <AnimatePresence mode="wait">
          {renderTab()}
        </AnimatePresence>
      </main>

      {/* ── Mobile Bottom Nav ─────────────────────────────── */}
      <motion.nav
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 280, damping: 26 }}
        className="fixed left-1/2 -translate-x-1/2 z-40 md:hidden w-max max-w-[calc(100vw-1.5rem)]"
        style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-center gap-1 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-[26px] glass-nav shadow-2xl"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.3), 0 0 0 1px var(--glass-border)' }}>
          {TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                whileTap={{ scale: 0.88 }}
                className="flex flex-col items-center gap-0.5 px-4 sm:px-5 py-1.5 rounded-[20px] transition-all whitespace-nowrap cursor-pointer"
                style={{
                  background: active ? 'rgba(139,92,246,0.18)' : 'transparent',
                  color: active ? 'var(--accent-violet)' : 'var(--text-tertiary)',
                }}
              >
                <motion.div animate={{ scale: active ? 1.12 : 1 }} transition={{ type: 'spring', stiffness: 400 }}>
                  <Icon className="w-5 h-5" />
                </motion.div>
                <span className="text-[11px] font-semibold leading-none">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.nav>

      {/* ── Transaction Editor Modal ───────────────────────── */}
      <AnimatePresence>
        {scannedTransaction && (
          <TransactionEditor
            transaction={scannedTransaction}
            onSave={handleSaveScanned}
            onCancel={() => setScannedTransaction(null)}
            customCategories={customCategories}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   ROOT
══════════════════════════════════════════════════════════ */
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
