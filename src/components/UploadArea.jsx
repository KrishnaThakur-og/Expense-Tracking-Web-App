import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Image as ImageIcon, Camera, RefreshCw, Layers, CheckCircle, Sparkles, FileImage } from 'lucide-react';
import { createWorker } from 'tesseract.js';
import { parseUPIReceipt } from '../utils/ocrParser';

const MOCK_RECEIPT_TEMPLATES = [
    {
        name: "PhonePe (₹1,250.50)",
        text: `PhonePe\nTransaction Status: Successful\nPaid to:\nAravind Sharma\naravind.sharma@ybl\n₹ 1,250.50\nDate: Jul 06, 2026, 12:45 PM\nTransaction ID: T2607061245009999999999`
    },
    {
        name: "GPay Grocery (₹450.00)",
        text: `Google Pay\nTo: Instamart Store Clerk\ninstamart@okhdfcbank\nUPI Transaction ID: 312345678901\nINR 450.00\nJuly 05, 2026`
    },
    {
        name: "Paytm Coffee (₹80.00)",
        text: `Paytm\nPaid successfully to\nStarbucks Coffee Shop\nstarbucks@paytm\n₹80.00\n07 Jul, 11:30 AM\nUPI Ref No: 418529384029`
    }
];

export default function UploadArea({ onScanComplete }) {
    const [isDragActive, setIsDragActive] = useState(false);
    const [loading, setLoading] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);
    const [scanStatus, setScanStatus] = useState('');
    const fileInputRef = useRef(null);

    const processImageText = async (imageFile) => {
        setLoading(true);
        setScanProgress(0);
        setScanStatus('Initializing OCR engine...');
        try {
            const worker = await createWorker('eng');
            setScanStatus('Analyzing receipt layout...');
            setScanProgress(25);
            const { data: { text } } = await worker.recognize(imageFile);
            setScanStatus('Running heuristics parsing...');
            setScanProgress(80);
            await worker.terminate();
            const parsedResult = parseUPIReceipt(text);
            setScanProgress(100);
            setScanStatus('Scan complete!');
            setTimeout(() => { onScanComplete(parsedResult); resetState(); }, 500);
        } catch (error) {
            console.error(error);
            alert('OCR failed. Falling back to manual entry. Error: ' + error.message);
            onScanComplete(parseUPIReceipt(''));
            resetState();
        }
    };

    const resetState = () => { setLoading(false); setScanProgress(0); setScanStatus(''); };

    const handleDrag = (e) => {
        e.preventDefault(); e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") setIsDragActive(true);
        else if (e.type === "dragleave") setIsDragActive(false);
    };

    const handleDrop = (e) => {
        e.preventDefault(); e.stopPropagation();
        setIsDragActive(false);
        if (e.dataTransfer.files?.[0]) processImageText(e.dataTransfer.files[0]);
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files?.[0]) processImageText(e.target.files[0]);
    };

    const triggerMockScan = (templateText) => {
        setLoading(true); setScanStatus('Initializing scanner...'); setScanProgress(10);
        const steps = [
            { p: 30, s: 'Extracting digital pixels...', t: 300 },
            { p: 65, s: 'Matching heuristics...', t: 650 },
            { p: 90, s: 'Classifying merchant...', t: 1050 },
            { p: 100, s: 'Match found! ✓', t: 1380 }
        ];
        steps.forEach(({ p, s, t }) => {
            setTimeout(() => {
                setScanProgress(p); setScanStatus(s);
                if (p === 100) setTimeout(() => { onScanComplete(parseUPIReceipt(templateText)); resetState(); }, 350);
            }, t);
        });
    };

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.18)' }}>
                    <Layers className="w-4 h-4 text-violet-400" />
                </div>
                <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">Scan Receipt</h2>
                    <p className="text-[11px] text-slate-400 font-medium">Upload a UPI payment screenshot</p>
                </div>
            </div>

            {/* Hidden file input */}
            <input ref={fileInputRef} type="file" className="hidden" accept="image/*,application/pdf" onChange={handleChange} disabled={loading} />

            {/* Upload Zone / Scanner */}
            <AnimatePresence mode="wait">
                {loading ? (
                    /* ── Scanning State ── */
                    <motion.div
                        key="scanner"
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                        className="relative w-full min-h-[220px] rounded-[20px] flex flex-col items-center justify-center p-6 overflow-hidden"
                        style={{ border: '1px solid rgba(139,92,246,0.25)', background: 'rgba(139,92,246,0.06)' }}
                    >
                        {/* Liquid fill */}
                        <div
                            className="absolute bottom-0 left-0 right-0 transition-all duration-300"
                            style={{
                                height: `${scanProgress}%`,
                                background: 'linear-gradient(to top, rgba(139,92,246,0.12), transparent)',
                            }}
                        />

                        {/* Laser scan line */}
                        <div className="absolute left-0 right-0 h-px animate-scan"
                            style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.8), rgba(6,182,212,0.8), transparent)', boxShadow: '0 0 12px rgba(139,92,246,0.6)' }} />

                        <div className="relative z-10 flex flex-col items-center gap-3 text-center">
                            <RefreshCw className="w-9 h-9 text-violet-400 animate-spin" />
                            <div>
                                <p className="font-bold text-sm text-white">{scanStatus}</p>
                                <p className="text-[11px] text-slate-400 mt-0.5">Progress: {scanProgress}%</p>
                            </div>
                            {/* Progress bar */}
                            <div className="w-44 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                                <motion.div
                                    className="h-full rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${scanProgress}%` }}
                                    transition={{ ease: 'easeOut' }}
                                    style={{ background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)', boxShadow: '0 0 10px rgba(139,92,246,0.5)' }}
                                />
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    /* ── Drop Zone ── */
                    <motion.div
                        key="dropzone"
                        initial={{ scale: 0.98, opacity: 0.9 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ y: -3, scale: 1.012 }}
                        whileTap={{ scale: 0.985 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className="relative w-full min-h-[220px] rounded-[20px] flex flex-col items-center justify-center p-6 text-center cursor-pointer select-none transition-all"
                        style={{
                            border: isDragActive ? '2px solid rgba(139,92,246,0.7)' : '2px dashed rgba(255,255,255,0.12)',
                            background: isDragActive ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.02)',
                            boxShadow: isDragActive ? '0 0 30px rgba(139,92,246,0.2), inset 0 0 30px rgba(139,92,246,0.05)' : 'none',
                        }}
                    >
                        {/* Animated dash border overlay */}
                        {!isDragActive && (
                            <div className="absolute inset-0 rounded-[20px] pointer-events-none"
                                style={{ border: '1.5px dashed rgba(139,92,246,0.2)' }} />
                        )}

                        {/* Floating icon */}
                        <motion.div
                            animate={{ y: [0, -8, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                            style={{ background: 'rgba(139,92,246,0.15)', boxShadow: '0 0 24px rgba(139,92,246,0.25)' }}
                        >
                            <UploadCloud className="w-7 h-7 text-violet-400" />
                        </motion.div>

                        <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                            Drop receipt here, or{' '}
                            <span style={{ background: 'linear-gradient(135deg,#a78bfa,#60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                                browse
                            </span>
                        </p>
                        <p className="text-[11px] text-slate-400 mb-5">PhonePe, GPay, Paytm screenshots · PNG / JPG / PDF</p>

                        {/* Action buttons */}
                        <div className="flex items-center gap-3" onClick={e => e.stopPropagation()}>
                            <motion.button
                                whileHover={{ scale: 1.04, boxShadow: '0 6px 24px rgba(139,92,246,0.5)' }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => fileInputRef.current?.click()}
                                className="btn-primary text-xs flex items-center gap-1.5 !px-4 !py-2"
                            >
                                <FileImage className="w-3.5 h-3.5" /> Browse Files
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.04 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => fileInputRef.current?.click()}
                                className="btn-glass text-xs flex items-center gap-1.5 !px-4 !py-2 !rounded-2xl !text-slate-300"
                            >
                                <Camera className="w-3.5 h-3.5" /> Camera
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Demo Templates */}
            <div className="p-4 rounded-[18px] border space-y-3" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Quick Test Receipts</span>
                    <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-violet-400" style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }}>
                        Simulator
                    </span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {MOCK_RECEIPT_TEMPLATES.map((tmpl, idx) => (
                        <motion.button
                            key={idx}
                            whileHover={{ scale: 1.04, y: -1 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={e => { e.stopPropagation(); triggerMockScan(tmpl.text); }}
                            disabled={loading}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl cursor-pointer transition-all disabled:opacity-40"
                            style={{
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.08)',
                                color: '#94a3b8'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(139,92,246,0.12)'; e.currentTarget.style.color = '#a78bfa'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.25)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                        >
                            <CheckCircle className="w-3 h-3 text-violet-500 shrink-0" />
                            {tmpl.name}
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    );
}
