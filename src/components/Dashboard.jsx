import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
    TrendingDown, Download, Search,
    Filter, Trash2, Plus, Settings, ShieldAlert,
    CreditCard, ChevronDown, Check, X,
    BarChart2, Wallet, Receipt, Zap
} from 'lucide-react';
import {
    ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar,
    XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';

const CHART_COLORS = [
    '#8B5CF6', '#3B82F6', '#06B6D4', '#10B981', '#F59E0B',
    '#EF4444', '#EC4899', '#6366F1', '#14B8A6', '#84CC16'
];

const CATEGORY_COLORS = {
    Food: { bg: 'rgba(139,92,246,0.15)', text: '#a78bfa', border: 'rgba(139,92,246,0.3)' },
    Grocery: { bg: 'rgba(16,185,129,0.15)', text: '#34d399', border: 'rgba(16,185,129,0.3)' },
    Travel: { bg: 'rgba(59,130,246,0.15)', text: '#60a5fa', border: 'rgba(59,130,246,0.3)' },
    Shopping: { bg: 'rgba(245,158,11,0.15)', text: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
    Bills: { bg: 'rgba(239,68,68,0.15)', text: '#f87171', border: 'rgba(239,68,68,0.3)' },
    Entertainment: { bg: 'rgba(236,72,153,0.15)', text: '#f472b6', border: 'rgba(236,72,153,0.3)' },
    Medical: { bg: 'rgba(6,182,212,0.15)', text: '#22d3ee', border: 'rgba(6,182,212,0.3)' },
    Rent: { bg: 'rgba(99,102,241,0.15)', text: '#818cf8', border: 'rgba(99,102,241,0.3)' },
    Education: { bg: 'rgba(20,184,166,0.15)', text: '#2dd4bf', border: 'rgba(20,184,166,0.3)' },
    Electronics: { bg: 'rgba(132,204,22,0.15)', text: '#a3e635', border: 'rgba(132,204,22,0.3)' },
    Other: { bg: 'rgba(148,163,184,0.15)', text: '#94a3b8', border: 'rgba(148,163,184,0.3)' },
};

const APP_COLORS = {
    PhonePe: '#7C3AED',
    'Google Pay': '#EA4335',
    Paytm: '#02AFF0',
    Other: '#64748B',
};

const inputClass = "glass-input";
const labelClass = "block text-xs font-semibold mb-1.5";

// Custom Recharts tooltip
const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="glass-panel rounded-2xl p-3 border border-slate-200/70 dark:border-white/10 shadow-xl">
            {label && <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</p>}
            <p className="text-sm font-bold text-slate-900 dark:text-white">₹{payload[0]?.value?.toLocaleString('en-IN')}</p>
        </div>
    );
};

// Time-based greeting helper
function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
}

export default function Dashboard({ expenses, onAddExpense, onDeleteExpense, customCategories, onAddCustomCategory }) {
    const { user, updateProfile } = useAuth();

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedApp, setSelectedApp] = useState('All');
    const [newBudget, setNewBudget] = useState(user?.monthlyBudget || 10000);
    const [profileName, setProfileName] = useState(user?.name || '');
    const [profilePhone, setProfilePhone] = useState(user?.phone || '');
    const [showProfileSettings, setShowProfileSettings] = useState(false);
    const [newCatInput, setNewCatInput] = useState('');
    const [showManualEntry, setShowManualEntry] = useState(false);
    const [manualAmount, setManualAmount] = useState('');
    const [manualReceiver, setManualReceiver] = useState('');
    const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
    const [manualCategory, setManualCategory] = useState('Other');
    const [manualApp, setManualApp] = useState('Other');
    const [manualNotes, setManualNotes] = useState('');
    const searchInputRef = useRef(null);

    useEffect(() => {
        setProfileName(user?.name || '');
        setProfilePhone(user?.phone || '');
        setNewBudget(user?.monthlyBudget || 10000);
    }, [user]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const exportToCSV = () => {
        if (expenses.length === 0) return alert('No transaction data to export');
        const headers = ['Amount (INR)', 'Date', 'Receiver', 'UPI ID', 'Transaction ID', 'Category', 'Payment App', 'Notes'];
        const rows = expenses.map(exp => [
            exp.amount, exp.date,
            `"${exp.receiver.replace(/"/g, '""')}"`,
            exp.upiId || 'N/A',
            `"${exp.transactionId || 'N/A'}"`,
            exp.category, exp.paymentApp,
            `"${(exp.notes || '').replace(/"/g, '""')}"`
        ]);
        const csvContent = "data:text/csv;charset=utf-8,"
            + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        const safeName = (user?.name || 'User').replace(/\s+/g, '_');
        link.setAttribute("download", `LiquiTrack_Expenses_${safeName}_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleSaveProfile = (e) => {
        e.preventDefault();
        updateProfile(profileName, profilePhone, newBudget);
        setShowProfileSettings(false);
    };

    const handleManualSubmit = (e) => {
        e.preventDefault();
        if (!manualAmount || !manualReceiver) return;
        const newExp = {
            id: Math.random().toString(36).substr(2, 9),
            amount: parseFloat(manualAmount),
            date: manualDate,
            receiver: manualReceiver,
            upiId: '',
            transactionId: `MAN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            category: manualCategory,
            paymentApp: manualApp,
            notes: manualNotes || 'Manual Entry'
        };
        onAddExpense(newExp);
        setManualAmount(''); setManualReceiver('');
        setManualDate(new Date().toISOString().split('T')[0]);
        setManualCategory('Other'); setManualApp('Other'); setManualNotes('');
        setShowManualEntry(false);
    };

    const handleAddCategorySubmit = (e) => {
        e.preventDefault();
        const cleaned = newCatInput.trim();
        if (cleaned && !customCategories.includes(cleaned)) {
            onAddCustomCategory(cleaned);
            setNewCatInput('');
        }
    };

    const filteredExpenses = useMemo(() => {
        return expenses.filter(exp => {
            const matchSearch =
                exp.receiver.toLowerCase().includes(search.toLowerCase()) ||
                exp.notes?.toLowerCase().includes(search.toLowerCase()) ||
                exp.upiId?.toLowerCase().includes(search.toLowerCase()) ||
                exp.transactionId?.toLowerCase().includes(search.toLowerCase());
            const matchCategory = selectedCategory === 'All' || exp.category === selectedCategory;
            const matchApp = selectedApp === 'All' || exp.paymentApp === selectedApp;
            return matchSearch && matchCategory && matchApp;
        }).sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [expenses, search, selectedCategory, selectedApp]);

    const totals = useMemo(() => {
        const currentMonthStr = new Date().toISOString().substring(0, 7);
        let monthTotal = 0, allTotal = 0;
        expenses.forEach(exp => {
            allTotal += exp.amount;
            if (exp.date.startsWith(currentMonthStr)) monthTotal += exp.amount;
        });
        return {
            monthTotal, allTotal,
            budgetLimit: user?.monthlyBudget || 10000,
            percentUsed: Math.min(Math.round((monthTotal / (user?.monthlyBudget || 10000)) * 100), 200)
        };
    }, [expenses, user]);

    const pieChartData = useMemo(() => {
        const catsMap = {};
        expenses.forEach(exp => { catsMap[exp.category] = (catsMap[exp.category] || 0) + exp.amount; });
        return Object.keys(catsMap).map(cat => ({ name: cat, value: Math.round(catsMap[cat]) }));
    }, [expenses]);

    const barChartData = useMemo(() => {
        const dailyMap = {};
        expenses.forEach(exp => { dailyMap[exp.date] = (dailyMap[exp.date] || 0) + exp.amount; });
        return Object.keys(dailyMap).sort().slice(-7).map(dateKey => {
            const d = new Date(dateKey);
            return { date: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }), amount: Math.round(dailyMap[dateKey]) };
        });
    }, [expenses]);

    const categoriesList = ['Food', 'Grocery', 'Electronics', 'Travel', 'Shopping', 'Bills', 'Rent', 'Medical', 'Education', 'Entertainment', 'Other', ...customCategories];

    const cardVariants = {
        hidden: { opacity: 0, y: 16 },
        visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, type: 'spring', stiffness: 280, damping: 22 } })
    };

    return (
        <div className="space-y-5">

            {/* ═══ HEADER ══════════════════════════════════════════ */}
            <motion.div
                variants={cardVariants} custom={0} initial="hidden" animate="visible"
                className="glass-panel rounded-[24px] p-4 sm:p-5 relative overflow-hidden"
                style={{ borderColor: 'rgba(255,255,255,0.08)' }}
            >
                {/* top highlight strip */}
                <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), rgba(59,130,246,0.5), transparent)' }} />

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                    {/* Avatar + greeting */}
                    <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                        <div
                            className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-bold text-lg sm:text-xl text-white shrink-0 shadow-lg"
                            style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', boxShadow: '0 0 24px rgba(139,92,246,0.4)' }}
                        >
                            {(user?.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight truncate">
                                {getGreeting()} 👋 <span className="text-violet-600 dark:text-violet-400">{user?.name?.split(' ')[0] || 'there'}</span>
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                Manage receipts, track budgets &amp; review insights.
                            </p>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                        <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
                            onClick={() => setShowProfileSettings(!showProfileSettings)}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/50 dark:bg-white/[0.04] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/80 dark:hover:bg-white/10 transition-all cursor-pointer">
                            <Settings className="w-3.5 h-3.5 shrink-0" />
                            <span>Settings</span>
                        </motion.button>
                    </div>
                </div>
            </motion.div>

            {/* ═══ SETTINGS PANEL ══════════════════════════════════ */}
            <AnimatePresence>
                {showProfileSettings && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, scale: 0.97 }}
                        animate={{ opacity: 1, height: 'auto', scale: 1 }}
                        exit={{ opacity: 0, height: 0, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                        className="glass-panel rounded-[24px] p-6 overflow-hidden"
                        style={{ borderColor: 'rgba(139,92,246,0.2)' }}
                    >
                        <form onSubmit={handleSaveProfile} className="space-y-5">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.2)' }}>
                                    <Settings className="w-3.5 h-3.5 text-violet-400" />
                                </div>
                                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Profile &amp; Budget Settings</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className={labelClass}>Full Name</label>
                                    <input type="text" required value={profileName} onChange={e => setProfileName(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Phone</label>
                                    <input type="tel" value={profilePhone} onChange={e => setProfilePhone(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Monthly Budget Limit (₹)</label>
                                    <input type="number" required value={newBudget} onChange={e => setNewBudget(e.target.value)} className={inputClass} />
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                                    onClick={() => { setShowProfileSettings(false); setProfileName(user?.name || ''); setNewBudget(user?.monthlyBudget || 10000); }}
                                    className="px-4 py-2 text-xs font-semibold rounded-xl border border-white/10 bg-white/5 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 cursor-pointer transition-all hover:bg-white/10">
                                    Cancel
                                </motion.button>
                                <motion.button type="submit" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                                    className="btn-primary text-xs flex items-center gap-1.5">
                                    <Check className="w-3.5 h-3.5" /> Save Changes
                                </motion.button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══ BUDGET EXCEEDED BANNER ══════════════════════════ */}
            {totals.monthTotal > totals.budgetLimit && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-[20px] border flex items-center gap-4"
                    style={{ background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.25)' }}
                >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style={{ background: 'rgba(239,68,68,0.15)' }}>
                        <ShieldAlert className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                        <h4 className="font-bold text-sm text-red-500 dark:text-red-400">Monthly Budget Exceeded !</h4>
                        <p className="text-xs text-red-400/80">Spent ₹{totals.monthTotal.toLocaleString('en-IN')} of ₹{totals.budgetLimit.toLocaleString()} limit. Consider cutting discretionary expenses.</p>
                    </div>
                </motion.div>
            )}

            {/* ═══ STAT CARDS ══════════════════════════════════════ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">

                {/* Spent This Month */}
                {[
                    {
                        label: 'Spent This Month',
                        value: `₹${totals.monthTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
                        icon: <TrendingDown className="w-5 h-5" />,
                        iconBg: 'rgba(139,92,246,0.15)', iconColor: '#a78bfa',
                        sub: `${totals.percentUsed}% of ₹${totals.budgetLimit.toLocaleString()} budget`,
                        progress: totals.percentUsed,
                        progressColor: totals.percentUsed > 90 ? '#EF4444' : totals.percentUsed > 70 ? '#F59E0B' : '#8B5CF6',
                        spanClass: '',
                        i: 1,
                    },
                    {
                        label: 'Monthly Budget',
                        value: `₹${totals.budgetLimit.toLocaleString()}`,
                        icon: <Wallet className="w-5 h-5" />,
                        iconBg: 'rgba(59,130,246,0.15)', iconColor: '#60a5fa',
                        sub: 'Configure limit in Settings',
                        cta: { label: 'Adjust', fn: () => setShowProfileSettings(true) },
                        spanClass: '',
                        i: 2,
                    },
                    {
                        label: 'Transactions Logged',
                        value: expenses.length,
                        icon: <Receipt className="w-5 h-5" />,
                        iconBg: 'rgba(6,182,212,0.15)', iconColor: '#22d3ee',
                        sub: `Avg ₹${expenses.length ? Math.round(totals.allTotal / expenses.length).toLocaleString('en-IN') : 0} per transaction`,
                        spanClass: 'sm:col-span-2 lg:col-span-1',
                        i: 3,
                    }
                ].map(({ label, value, icon, iconBg, iconColor, sub, progress, progressColor, cta, spanClass, i }) => (
                    <motion.div
                        key={label}
                        variants={cardVariants} custom={i} initial="hidden" animate="visible"
                        whileHover={{ y: -3 }}
                        className={`glass-panel rounded-[22px] p-4 sm:p-5 relative overflow-hidden group transition-all duration-300 ${spanClass}`}
                        style={{ borderColor: 'rgba(255,255,255,0.07)' }}
                    >
                        {/* corner glow */}
                        <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-20 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none"
                            style={{ background: iconColor, filter: 'blur(24px)' }} />

                        <div className="flex justify-between items-start gap-2 mb-3 relative z-10">
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 min-w-0">{label}</span>
                            <div className="p-2 rounded-xl shrink-0" style={{ background: iconBg }}>
                                <span style={{ color: iconColor }}>{icon}</span>
                            </div>
                        </div>

                        <div className="relative z-10 min-w-0">
                            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-1 tabular-nums break-words">{value}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{sub}</div>

                            {progress !== undefined && (
                                <div className="mt-3 h-1.5 rounded-full overflow-hidden bg-slate-900/10 dark:bg-white/[0.08]">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(progress, 100)}%` }}
                                        transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
                                        className="h-full rounded-full"
                                        style={{ background: progressColor, boxShadow: `0 0 12px ${progressColor}60` }}
                                    />
                                </div>
                            )}

                            {cta && (
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                    onClick={cta.fn}
                                    className="mt-3 text-[11px] font-bold text-violet-600 dark:text-violet-400 cursor-pointer hover:text-violet-500 transition-colors"
                                >
                                    {cta.label} →
                                </motion.button>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* ═══ CHARTS ══════════════════════════════════════════ */}
            {expenses.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    {/* Donut Chart */}
                    <motion.div
                        variants={cardVariants} custom={4} initial="hidden" animate="visible"
                        className="glass-panel rounded-[22px] p-4 sm:p-6 relative overflow-hidden flex flex-col"
                        style={{ borderColor: 'rgba(255,255,255,0.07)' }}
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(139,92,246,0.15)' }}>
                                <Zap className="w-4 h-4 text-violet-500 dark:text-violet-400" />
                            </div>
                            <h3 className="text-sm font-bold text-slate-800 dark:text-white tracking-tight">Category Breakdown</h3>
                        </div>

                        <div className="relative h-[190px] sm:h-[210px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <defs>
                                        {pieChartData.map((_, i) => (
                                            <radialGradient key={i} id={`pieGrad${i}`} cx="50%" cy="50%" r="50%">
                                                <stop offset="0%" stopColor={CHART_COLORS[i % CHART_COLORS.length]} stopOpacity={1} />
                                                <stop offset="100%" stopColor={CHART_COLORS[i % CHART_COLORS.length]} stopOpacity={0.65} />
                                            </radialGradient>
                                        ))}
                                    </defs>
                                    <Pie
                                        data={pieChartData}
                                        cx="50%" cy="50%"
                                        innerRadius={54} outerRadius={78}
                                        paddingAngle={3} dataKey="value"
                                        animationBegin={0} animationDuration={900}
                                    >
                                        {pieChartData.map((_, i) => (
                                            <Cell key={i} fill={`url(#pieGrad${i})`} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>

                            {/* center total — pinned strictly to chart wrapper */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4">
                                <div className="text-xs sm:text-[13px] font-extrabold text-slate-900 dark:text-white tabular-nums max-w-[96px] truncate">
                                    ₹{totals.allTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Total</div>
                            </div>
                        </div>

                        {/* Responsive wrapping legend */}
                        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 mt-2 pt-2 border-t border-slate-200/50 dark:border-white/[0.06]">
                            {pieChartData.map((entry, i) => (
                                <div key={entry.name} className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                                    <span>{entry.name}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Bar Chart */}
                    <motion.div
                        variants={cardVariants} custom={5} initial="hidden" animate="visible"
                        className="glass-panel rounded-[22px] p-4 sm:p-6 relative overflow-hidden"
                        style={{ borderColor: 'rgba(255,255,255,0.07)' }}
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(59,130,246,0.15)' }}>
                                <BarChart2 className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                            </div>
                            <h3 className="text-sm font-bold text-slate-800 dark:text-white tracking-tight">Daily Spending · Last 7 Days</h3>
                        </div>
                        <div className="h-[210px] sm:h-[240px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barChartData} barCategoryGap="30%">
                                    <defs>
                                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.95} />
                                            <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.7} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" vertical={false} />
                                    <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontWeight: 600 }} />
                                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `₹${v}`} tick={{ fill: '#64748b', fontWeight: 600 }} width={48} />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(139,92,246,0.06)' }} />
                                    <Bar dataKey="amount" fill="url(#barGradient)" radius={[8, 8, 0, 0]} maxBarSize={36}
                                        animationBegin={0} animationDuration={800} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* ═══ MANUAL ENTRY ════════════════════════════════════ */}
            <div className="space-y-3">
                <motion.button
                    whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.985 }}
                    onClick={() => setShowManualEntry(!showManualEntry)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-[18px] border border-violet-500/25 text-xs font-semibold text-violet-500 dark:text-violet-400 cursor-pointer transition-all"
                    style={{ background: 'rgba(139,92,246,0.07)' }}
                >
                    <Plus className="w-4 h-4" />
                    {showManualEntry ? 'Close Manual Editor' : '+ Add Manual Expense'}
                </motion.button>

                <AnimatePresence>
                    {showManualEntry && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                            className="glass-panel rounded-[22px] p-6 overflow-hidden"
                            style={{ borderColor: 'rgba(255,255,255,0.07)' }}
                        >
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Log Expense Manually</h3>
                            <form onSubmit={handleManualSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <label className={labelClass}>Amount (₹)</label>
                                        <input type="number" step="0.01" required value={manualAmount}
                                            onChange={e => setManualAmount(e.target.value)} className={inputClass} placeholder="0.00" />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Receiver</label>
                                        <input type="text" required value={manualReceiver}
                                            onChange={e => setManualReceiver(e.target.value)} className={inputClass} placeholder="Metro Food Store" />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Date</label>
                                        <input type="date" required value={manualDate}
                                            onChange={e => setManualDate(e.target.value)} className={inputClass} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Category</label>
                                        <select value={manualCategory} onChange={e => setManualCategory(e.target.value)}
                                            className={inputClass}>
                                            {categoriesList.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Payment App</label>
                                        <select value={manualApp} onChange={e => setManualApp(e.target.value)}
                                            className={inputClass}>
                                            {['PhonePe', 'Google Pay', 'Paytm', 'Other'].map(app => <option key={app} value={app}>{app}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className={labelClass}>Notes (Optional)</label>
                                        <input type="text" value={manualNotes}
                                            onChange={e => setManualNotes(e.target.value)} className={inputClass} placeholder="Internal remarks..." />
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <motion.button type="submit" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                        className="btn-primary text-xs flex items-center gap-1.5">
                                        <Check className="w-3.5 h-3.5" /> Log Transaction
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ═══ TRANSACTIONS PANEL ══════════════════════════════ */}
            <motion.div
                variants={cardVariants} custom={6} initial="hidden" animate="visible"
                className="glass-panel rounded-[24px] p-4 sm:p-6 space-y-4 sm:space-y-5"
                style={{ borderColor: 'rgba(255,255,255,0.07)' }}
            >
                {/* Header row */}
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3.5 sm:gap-4">
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">Recent Transactions</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 w-full xl:max-w-3xl">
                        {/* Search */}
                        <div className="relative sm:col-span-2">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-9 pr-12 py-2.5 text-base sm:text-xs rounded-2xl bg-white/50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] focus:outline-none focus:ring-2 focus:ring-violet-500/40 text-slate-800 dark:text-white font-medium placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all"
                                placeholder="Search receiver, UPI ID or notes..."
                            />
                            {search ? (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    aria-label="Clear search"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            ) : (
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-400 border border-slate-300/60 dark:border-white/10 rounded-md px-1.5 py-0.5 bg-white/40 dark:bg-white/5 hidden sm:block pointer-events-none">⌘K</span>
                            )}
                        </div>

                        {/* Category filter */}
                        <div className="relative">
                            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none z-10" />
                            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}
                                className="glass-input pl-9 pr-8 py-2.5 text-sm sm:text-xs appearance-none truncate">
                                <option value="All">All Categories</option>
                                {categoriesList.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                        </div>

                        {/* App filter */}
                        <div className="relative">
                            <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none z-10" />
                            <select value={selectedApp} onChange={e => setSelectedApp(e.target.value)}
                                className="glass-input pl-9 pr-8 py-2.5 text-sm sm:text-xs appearance-none truncate">
                                <option value="All">All Apps</option>
                                {['PhonePe', 'Google Pay', 'Paytm', 'Other'].map(app => <option key={app} value={app}>{app}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Category manager + Export */}
                <div className="p-3.5 sm:p-4 rounded-[18px] border border-slate-200/60 dark:border-white/[0.06] bg-white/30 dark:bg-white/[0.03]">
                    <form onSubmit={handleAddCategorySubmit} className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 shrink-0 hidden sm:inline">Custom Tag:</span>
                            <input type="text" value={newCatInput} onChange={e => setNewCatInput(e.target.value)}
                                className="flex-1 min-w-0 sm:max-w-xs px-3 py-2 text-base sm:text-xs rounded-xl bg-white/60 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] focus:outline-none focus:ring-1 focus:ring-violet-500/50 text-slate-900 dark:text-white font-medium transition-all"
                                placeholder="Add Custom Category..." />
                            <motion.button type="submit" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                className="px-3 py-2 text-xs font-semibold rounded-xl border border-violet-500/25 text-violet-600 dark:text-violet-400 cursor-pointer transition-all flex items-center gap-1 shrink-0"
                                style={{ background: 'rgba(139,92,246,0.08)' }}>
                                <Plus className="w-3.5 h-3.5" /> Add
                            </motion.button>
                        </div>
                        <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                            onClick={exportToCSV}
                            className="sm:ml-auto px-4 py-2 text-xs font-semibold rounded-xl border border-cyan-500/25 text-cyan-600 dark:text-cyan-400 cursor-pointer transition-all flex items-center justify-center gap-1.5 shrink-0"
                            style={{ background: 'rgba(6,182,212,0.08)' }}>
                            <Download className="w-3.5 h-3.5" /> Export CSV
                        </motion.button>
                    </form>
                </div>

                {/* Mobile Card List (< md) */}
                <div className="md:hidden space-y-2.5">
                    <AnimatePresence initial={false}>
                        {filteredExpenses.length > 0 ? (
                            filteredExpenses.map((exp, idx) => {
                                const catStyle = CATEGORY_COLORS[exp.category] || CATEGORY_COLORS.Other;
                                const appColor = APP_COLORS[exp.paymentApp] || APP_COLORS.Other;
                                return (
                                    <motion.div
                                        key={exp.id}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.18, delay: Math.min(idx * 0.025, 0.2) }}
                                        className="p-3.5 rounded-2xl border border-slate-200/60 dark:border-white/[0.06] bg-white/40 dark:bg-white/[0.02] space-y-2.5"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{exp.receiver}</div>
                                                {exp.notes && <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{exp.notes}</div>}
                                            </div>
                                            <div className="text-right shrink-0">
                                                <div className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                                                    ₹{exp.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </div>
                                                <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 font-mono">
                                                    {new Date(exp.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/40 dark:border-white/[0.05]">
                                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                                    style={{ background: catStyle.bg, color: catStyle.text, border: `1px solid ${catStyle.border}` }}>
                                                    {exp.category}
                                                </span>
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: appColor }} />
                                                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">{exp.paymentApp}</span>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => onDeleteExpense(exp.id)}
                                                aria-label={`Delete ${exp.receiver}`}
                                                className="p-2 -mr-1 rounded-xl text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })
                        ) : (
                            <div className="text-center py-10 text-slate-500 dark:text-slate-500 select-none">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.1)' }}>
                                        <Receipt className="w-5 h-5 text-violet-400 opacity-60" />
                                    </div>
                                    <p className="text-xs">No records found. Upload a receipt or add manually.</p>
                                </div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Desktop Transactions Table (>= md) */}
                <div className="hidden md:block overflow-x-auto rounded-[18px] border border-slate-200/60 dark:border-white/[0.06]">
                    <table className="w-full border-collapse text-left text-xs">
                        <thead>
                            <tr className="bg-slate-900/[0.03] dark:bg-white/[0.03] border-b border-slate-200/60 dark:border-white/[0.06]">
                                {['Receiver', 'Category', 'App', 'Date', 'Amount', ''].map(h => (
                                    <th key={h} className={`px-4 lg:px-5 py-3.5 font-bold uppercase tracking-widest text-[10px] text-slate-500 dark:text-slate-500 ${h === 'Amount' ? 'text-right' : ''}`}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence initial={false}>
                                {filteredExpenses.length > 0 ? (
                                    filteredExpenses.map((exp, idx) => {
                                        const catStyle = CATEGORY_COLORS[exp.category] || CATEGORY_COLORS.Other;
                                        const appColor = APP_COLORS[exp.paymentApp] || APP_COLORS.Other;
                                        return (
                                            <motion.tr
                                                key={exp.id}
                                                initial={{ opacity: 0, y: 4 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, x: -30 }}
                                                transition={{ duration: 0.18, delay: idx * 0.03 }}
                                                className="group transition-all duration-150 cursor-default hover:bg-slate-900/[0.02] dark:hover:bg-white/[0.025]"
                                                style={{ borderBottom: '1px solid rgba(148,163,184,0.1)' }}
                                            >
                                                {/* Receiver */}
                                                <td className="px-4 lg:px-5 py-3.5">
                                                    <div className="font-semibold text-slate-800 dark:text-slate-100 text-xs leading-tight max-w-[180px] lg:max-w-[260px] truncate">{exp.receiver}</div>
                                                    {exp.notes && <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[180px] lg:max-w-[260px]">{exp.notes}</div>}
                                                </td>
                                                {/* Category badge */}
                                                <td className="px-4 lg:px-5 py-3.5 whitespace-nowrap">
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                                        style={{ background: catStyle.bg, color: catStyle.text, border: `1px solid ${catStyle.border}` }}>
                                                        {exp.category}
                                                    </span>
                                                </td>
                                                {/* App */}
                                                <td className="px-4 lg:px-5 py-3.5 whitespace-nowrap">
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="w-2 h-2 rounded-full shrink-0" style={{ background: appColor }} />
                                                        <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">{exp.paymentApp}</span>
                                                    </div>
                                                </td>
                                                {/* Date */}
                                                <td className="px-4 lg:px-5 py-3.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap font-mono">
                                                    {new Date(exp.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: '2-digit' })}
                                                </td>
                                                {/* Amount */}
                                                <td className="px-4 lg:px-5 py-3.5 text-right whitespace-nowrap">
                                                    <span className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">₹{exp.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                                </td>
                                                {/* Delete */}
                                                <td className="px-4 lg:px-5 py-3.5 text-center">
                                                    <motion.button
                                                        whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.9 }}
                                                        onClick={() => onDeleteExpense(exp.id)}
                                                        aria-label={`Delete ${exp.receiver}`}
                                                        className="p-1.5 rounded-xl text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition-all opacity-60 group-hover:opacity-100 cursor-pointer">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </motion.button>
                                                </td>
                                            </motion.tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="text-center py-12 text-slate-400 dark:text-slate-500 select-none">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.1)' }}>
                                                    <Receipt className="w-5 h-5 text-violet-400 opacity-60" />
                                                </div>
                                                <p className="text-xs">No records found. Upload a receipt or add manually.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* ═══ PRIVACY NOTICE ══════════════════════════════════ */}
            <motion.div
                variants={cardVariants} custom={7} initial="hidden" animate="visible"
                className="p-4 rounded-[20px] border flex items-start gap-4"
                style={{ background: 'rgba(6,182,212,0.05)', borderColor: 'rgba(6,182,212,0.15)' }}
            >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(6,182,212,0.12)' }}>
                    <ShieldAlert className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                    <h4 className="font-bold text-xs text-slate-800 dark:text-white mb-0.5">🔒 Privacy &amp; Security Notice</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        LiquiTrack processes all receipts locally on your device. Receipt scanning runs through Tesseract.js inside your browser sandbox — no payment data is ever uploaded to external servers.
                    </p>
                </div>
            </motion.div>

        </div>
    );
}
