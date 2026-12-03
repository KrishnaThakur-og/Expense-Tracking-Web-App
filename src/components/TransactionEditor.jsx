import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, X, AlertOctagon, Calendar, CreditCard, User, Landmark, Tag } from 'lucide-react';

const SYSTEM_CATEGORIES = [
    'Food', 'Grocery', 'Electronics', 'Travel', 'Shopping',
    'Bills', 'Rent', 'Medical', 'Education', 'Entertainment', 'Other'
];

const CATEGORY_COLORS = {
    Food: '#a78bfa', Grocery: '#34d399', Travel: '#60a5fa', Shopping: '#fbbf24',
    Bills: '#f87171', Entertainment: '#f472b6', Medical: '#22d3ee', Rent: '#818cf8',
    Education: '#2dd4bf', Electronics: '#a3e635', Other: '#94a3b8',
};

const inputClass = "w-full px-4 py-3 text-base sm:text-sm font-medium text-slate-900 dark:text-white bg-white/60 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] rounded-[16px] focus:outline-none focus:ring-2 focus:ring-violet-500/50 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all";
const labelClass = "block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5";

export default function TransactionEditor({ transaction, onSave, onCancel, customCategories = [] }) {
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState('');
    const [receiver, setReceiver] = useState('');
    const [upiId, setUpiId] = useState('');
    const [transactionId, setTransactionId] = useState('');
    const [category, setCategory] = useState('Other');
    const [paymentApp, setPaymentApp] = useState('Other');
    const [notes, setNotes] = useState('');

    const allCategories = [...SYSTEM_CATEGORIES, ...customCategories];

    useEffect(() => {
        if (transaction) {
            setAmount(transaction.amount !== undefined ? transaction.amount.toString() : '0');
            setDate(transaction.date || new Date().toISOString().split('T')[0]);
            setReceiver(transaction.receiver || '');
            setUpiId(transaction.upiId || '');
            setTransactionId(transaction.transactionId || '');
            setCategory(transaction.category || 'Other');
            setPaymentApp(transaction.paymentApp || 'Other');
            setNotes(transaction.notes || '');
        }
    }, [transaction]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...transaction, amount: parseFloat(amount) || 0, date, receiver, upiId, transactionId, category, paymentApp, notes });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4"
            style={{ background: 'rgba(5,8,22,0.72)', backdropFilter: 'blur(12px)' }}>

            <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 24 }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="w-full max-w-2xl relative overflow-y-auto max-h-[90dvh] bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-white/10 rounded-[24px] sm:rounded-[28px] shadow-2xl"
                style={{ backdropFilter: 'blur(24px)' }}
            >
                {/* Top gradient bar */}
                <div className="absolute top-0 left-0 right-0 h-1 rounded-t-[24px] sm:rounded-t-[28px]"
                    style={{ background: 'linear-gradient(90deg, #8B5CF6, #3B82F6, #06B6D4)' }} />

                <div className="p-5 sm:p-6 md:p-8 space-y-5 sm:space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-3">
                        <div className="min-w-0">
                            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">Confirm Transaction</h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Verify the details captured from your UPI receipt.</p>
                        </div>
                        <button type="button" onClick={onCancel} aria-label="Close editor"
                            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 transition-all cursor-pointer shrink-0">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Amount */}
                        <div>
                            <label className={labelClass}>Amount (₹)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-violet-400">₹</span>
                                <input type="number" step="0.01" required value={amount}
                                    onChange={e => setAmount(e.target.value)}
                                    className={inputClass + " pl-10 text-2xl font-extrabold"}
                                    placeholder="0.00" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Receiver */}
                            <div>
                                <label className={labelClass}>Paid To</label>
                                <div className="relative">
                                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                    <input type="text" required value={receiver} onChange={e => setReceiver(e.target.value)}
                                        className={inputClass + " pl-10"} placeholder="Merchant or Friend" />
                                </div>
                            </div>

                            {/* Date */}
                            <div>
                                <label className={labelClass}>Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                    <input type="date" required value={date} onChange={e => setDate(e.target.value)}
                                        className={inputClass + " pl-10"} />
                                </div>
                            </div>

                            {/* UPI ID */}
                            <div>
                                <label className={labelClass}>UPI Handle / ID</label>
                                <div className="relative">
                                    <Landmark className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                    <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)}
                                        className={inputClass + " pl-10"} placeholder="merchant@okhdfcbank" />
                                </div>
                            </div>

                            {/* Transaction ID */}
                            <div>
                                <label className={labelClass}>Transaction Ref / UTR</label>
                                <div className="relative">
                                    <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                                    <input type="text" value={transactionId} onChange={e => setTransactionId(e.target.value)}
                                        className={inputClass + " pl-10 font-mono"} placeholder="345678129012" />
                                </div>
                            </div>
                        </div>

                        {/* Payment App */}
                        <div>
                            <label className={labelClass}>Payment App</label>
                            <div className="flex gap-2 flex-wrap">
                                {['PhonePe', 'Google Pay', 'Paytm', 'Other'].map(app => (
                                    <motion.button key={app} type="button"
                                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
                                        onClick={() => setPaymentApp(app)}
                                        className={`px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-[14px] border transition-all cursor-pointer ${
                                            paymentApp === app
                                                ? 'text-white border-violet-500/50'
                                                : 'bg-slate-100/80 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-400'
                                        }`}
                                        style={paymentApp === app ? {
                                            background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
                                            boxShadow: '0 4px 16px rgba(139,92,246,0.3)'
                                        } : undefined}>
                                        {app}
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <label className={labelClass + " flex items-center gap-1"}>
                                <Tag className="w-3.5 h-3.5 text-violet-500 dark:text-violet-400" /> Category
                            </label>
                            <div className="flex flex-wrap gap-2 p-3 rounded-[18px] max-h-[120px] overflow-y-auto bg-slate-100/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
                                {allCategories.map(cat => (
                                    <motion.button key={cat} type="button"
                                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                        onClick={() => setCategory(cat)}
                                        className={`px-3 py-1.5 text-[11px] font-semibold rounded-xl border transition-all cursor-pointer ${
                                            category === cat
                                                ? ''
                                                : 'bg-white/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.07] text-slate-600 dark:text-slate-400'
                                        }`}
                                        style={category === cat ? {
                                            background: `${CATEGORY_COLORS[cat] || '#94a3b8'}20`,
                                            borderColor: `${CATEGORY_COLORS[cat] || '#94a3b8'}45`,
                                            color: CATEGORY_COLORS[cat] || '#64748b',
                                        } : undefined}>
                                        {cat}
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Notes */}
                        <div>
                            <label className={labelClass}>Notes / Remarks</label>
                            <textarea value={notes} onChange={e => setNotes(e.target.value)}
                                className={inputClass} rows={2}
                                placeholder="Dinner with teammates, monthly utility..." />
                        </div>

                        {/* OCR warning */}
                        {(!amount || amount === '0' || !receiver) && (
                            <div className="flex items-center gap-2.5 p-3 rounded-[14px] text-xs bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400">
                                <AlertOctagon className="w-4 h-4 shrink-0" />
                                <span>Please fill in the amount and receiver before saving.</span>
                            </div>
                        )}

                        {/* CTA Buttons */}
                        <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:gap-3 pt-1">
                            <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                onClick={onCancel}
                                className="sm:flex-1 py-3 text-sm font-semibold rounded-[18px] border border-slate-200/80 dark:border-white/[0.08] bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 cursor-pointer transition-all">
                                Discard
                            </motion.button>
                            <motion.button type="submit" whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
                                className="sm:flex-[3] py-3 text-sm font-bold text-white rounded-[18px] flex items-center justify-center gap-2 cursor-pointer transition-all"
                                style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', boxShadow: '0 8px 24px rgba(139,92,246,0.35)' }}>
                                <Check className="w-4 h-4 shrink-0" /> Confirm &amp; Save Expense
                            </motion.button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}
