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

const inputClass = "w-full px-4 py-3 text-sm font-medium text-slate-900 dark:text-white bg-white/40 dark:bg-white/[0.05] border border-white/40 dark:border-white/[0.08] rounded-[16px] focus:outline-none focus:ring-2 focus:ring-violet-500/50 placeholder:text-slate-400 dark:placeholder:text-slate-600 transition-all";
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(5,8,22,0.82)', backdropFilter: 'blur(12px)' }}>

            <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 24 }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="w-full max-w-2xl relative overflow-y-auto max-h-[90vh]"
                style={{
                    background: 'rgba(15,23,42,0.9)',
                    backdropFilter: 'blur(24px)',
                    border: '1px solid rgba(255,255,255,0.09)',
                    borderRadius: '28px',
                    boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)'
                }}
            >
                {/* Top gradient bar */}
                <div className="absolute top-0 left-0 right-0 h-1 rounded-t-[28px]"
                    style={{ background: 'linear-gradient(90deg, #8B5CF6, #3B82F6, #06B6D4)' }} />

                <div className="p-6 md:p-8 space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-xl font-extrabold text-white">Confirm Transaction</h2>
                            <p className="text-xs text-slate-400 mt-1">Verify the details captured from your UPI receipt.</p>
                        </div>
                        <button onClick={onCancel}
                            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer">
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
                                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                        onClick={() => setPaymentApp(app)}
                                        className="px-4 py-2 text-xs font-semibold rounded-[14px] border transition-all cursor-pointer"
                                        style={paymentApp === app ? {
                                            background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
                                            border: '1px solid rgba(139,92,246,0.5)',
                                            color: '#fff',
                                            boxShadow: '0 4px 16px rgba(139,92,246,0.3)'
                                        } : {
                                            background: 'rgba(255,255,255,0.04)',
                                            border: '1px solid rgba(255,255,255,0.08)',
                                            color: '#94a3b8'
                                        }}>
                                        {app}
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <label className={labelClass + " flex items-center gap-1"}>
                                <Tag className="w-3.5 h-3.5 text-violet-400" /> Category
                            </label>
                            <div className="flex flex-wrap gap-2 p-3 rounded-[18px] max-h-[110px] overflow-y-auto"
                                style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                {allCategories.map(cat => (
                                    <motion.button key={cat} type="button"
                                        whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                                        onClick={() => setCategory(cat)}
                                        className="px-3 py-1.5 text-[11px] font-semibold rounded-xl border transition-all cursor-pointer"
                                        style={category === cat ? {
                                            background: `${CATEGORY_COLORS[cat] || '#94a3b8'}20`,
                                            border: `1px solid ${CATEGORY_COLORS[cat] || '#94a3b8'}45`,
                                            color: CATEGORY_COLORS[cat] || '#94a3b8',
                                        } : {
                                            background: 'rgba(255,255,255,0.03)',
                                            border: '1px solid rgba(255,255,255,0.07)',
                                            color: '#64748b'
                                        }}>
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
                            <div className="flex items-center gap-2.5 p-3 rounded-[14px] text-xs"
                                style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', color: '#fbbf24' }}>
                                <AlertOctagon className="w-4 h-4 shrink-0" />
                                <span>Please fill in the amount and receiver before saving.</span>
                            </div>
                        )}

                        {/* CTA Buttons */}
                        <div className="flex gap-3 pt-1">
                            <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                onClick={onCancel}
                                className="flex-1 py-3 text-sm font-semibold rounded-[18px] border cursor-pointer transition-all"
                                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
                                Discard
                            </motion.button>
                            <motion.button type="submit" whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
                                className="flex-[3] py-3 text-sm font-bold text-white rounded-[18px] flex items-center justify-center gap-2 cursor-pointer transition-all"
                                style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', boxShadow: '0 8px 24px rgba(139,92,246,0.35)' }}>
                                <Check className="w-4 h-4" /> Confirm &amp; Save Expense
                            </motion.button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}
