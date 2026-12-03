import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    UploadCloud, Camera, RefreshCw, Layers, CheckCircle,
    Sparkles, FileImage, AlertTriangle, Edit3, X
} from 'lucide-react';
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

const MAX_OCR_DIMENSION = 1800;
const MIN_OCR_DIMENSION = 600;
const WORKER_TIMEOUT_MS = 30000;

/**
 * Downscales large mobile camera photos (to avoid WASM OOM) and upscales tiny
 * screenshots onto a white-backed canvas PNG so Tesseract receives a clean,
 * properly oriented image across iOS, Android, and desktop browsers.
 */
async function prepareImageForOCR(file) {
    if (!file) throw new Error('No file selected.');
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
    if (isPdf) {
        throw new Error('PDF files cannot be scanned directly. Please upload a PNG or JPG screenshot of your receipt.');
    }
    if (file.type && !file.type.startsWith('image/')) {
        throw new Error('Unsupported file type. Please select a PNG, JPG, or WebP receipt image.');
    }

    let bitmap = null;
    let imgEl = null;
    let objectUrl = null;

    try {
        let srcWidth = 0;
        let srcHeight = 0;

        if (typeof createImageBitmap === 'function') {
            try {
                bitmap = await createImageBitmap(file);
                srcWidth = bitmap.width;
                srcHeight = bitmap.height;
            } catch {
                bitmap = null;
            }
        }

        if (!bitmap) {
            objectUrl = URL.createObjectURL(file);
            imgEl = await new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => reject(new Error('Could not decode this image format on your device. Try PNG or JPG.'));
                img.src = objectUrl;
            });
            srcWidth = imgEl.naturalWidth || imgEl.width;
            srcHeight = imgEl.naturalHeight || imgEl.height;
        }

        if (!srcWidth || !srcHeight) {
            throw new Error('Selected image appears to be empty.');
        }

        const maxSide = Math.max(srcWidth, srcHeight);
        let scale = 1;
        if (maxSide > MAX_OCR_DIMENSION) {
            scale = MAX_OCR_DIMENSION / maxSide;
        } else if (maxSide < MIN_OCR_DIMENSION) {
            scale = Math.min(2, 1000 / maxSide);
        }

        const targetW = Math.max(1, Math.round(srcWidth * scale));
        const targetH = Math.max(1, Math.round(srcHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return file;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(bitmap || imgEl, 0, 0, targetW, targetH);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (blob) return blob;
        return canvas.toDataURL('image/png');
    } finally {
        if (bitmap && typeof bitmap.close === 'function') bitmap.close();
        if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
}

/**
 * Wraps tesseract.js createWorker with errorHandler + timeout so network or
 * IndexedDB errors on other devices fail fast instead of hanging forever.
 */
function createSafeWorker(options, onLogger) {
    return new Promise((resolve, reject) => {
        let settled = false;
        let workerInstance = null;

        const fail = (err) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            if (workerInstance) {
                workerInstance.terminate().catch(() => {});
            }
            reject(err instanceof Error ? err : new Error(String(err || 'OCR worker initialization failed')));
        };

        const timer = setTimeout(() => {
            fail(new Error('OCR engine timed out while loading language data.'));
        }, WORKER_TIMEOUT_MS);

        createWorker('eng', 1, {
            ...options,
            logger: (m) => onLogger?.(m),
            errorHandler: (err) => fail(err),
        })
            .then((worker) => {
                if (settled) {
                    worker.terminate().catch(() => {});
                    return;
                }
                settled = true;
                clearTimeout(timer);
                workerInstance = worker;
                resolve(worker);
            })
            .catch(fail);
    });
}

function getTesseractAttempts() {
    const baseHref = new URL(import.meta.env.BASE_URL || '/', window.location.origin).href;
    const workerPath = new URL('tesseract/worker.min.js', baseHref).href;
    const coreDir = new URL('tesseract', baseHref).href;
    const nonSimdCore = new URL('tesseract/tesseract-core-lstm.wasm.js', baseHref).href;

    return [
        {
            label: 'Initializing OCR engine...',
            options: { workerPath, workerBlobURL: false, corePath: coreDir },
        },
        {
            label: 'Retrying with compatibility core...',
            options: { workerPath, workerBlobURL: false, corePath: nonSimdCore, cacheMethod: 'none' },
        },
        {
            label: 'Switching to backup language mirror...',
            options: {
                workerPath,
                workerBlobURL: false,
                corePath: nonSimdCore,
                langPath: 'https://tessdata.projectnaptha.com/4.0.0',
                cacheMethod: 'none',
            },
        },
        {
            label: 'Trying secondary language mirror...',
            options: {
                workerPath,
                workerBlobURL: false,
                corePath: nonSimdCore,
                langPath: 'https://unpkg.com/@tesseract.js-data/eng@1.0.0/4.0.0_best_int',
                cacheMethod: 'none',
            },
        },
    ];
}

export default function UploadArea({ onScanComplete }) {
    const [isDragActive, setIsDragActive] = useState(false);
    const [loading, setLoading] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);
    const [scanStatus, setScanStatus] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);
    const lastFileRef = useRef(null);

    const handleLogger = (m) => {
        if (!m || typeof m.progress !== 'number') return;
        const pct = Math.round(m.progress * 100);
        if (m.status === 'loading tesseract core') {
            setScanStatus('Loading OCR core...');
            setScanProgress(Math.max(10, Math.round(pct * 0.25)));
        } else if (m.status === 'loading language traineddata') {
            setScanStatus('Downloading English OCR model...');
            setScanProgress(25 + Math.round(pct * 0.35));
        } else if (m.status === 'initializing api') {
            setScanStatus('Preparing receipt scanner...');
            setScanProgress(60 + Math.round(pct * 0.1));
        } else if (m.status === 'recognizing text') {
            setScanStatus('Reading receipt text...');
            setScanProgress(70 + Math.round(pct * 0.25));
        }
    };

    const processImageText = async (imageFile) => {
        lastFileRef.current = imageFile;
        setErrorMsg('');
        setLoading(true);
        setScanProgress(5);
        setScanStatus('Optimizing image for your device...');

        try {
            if (typeof WebAssembly !== 'object') {
                throw new Error('WebAssembly is disabled in this browser. Please enable it or enter details manually.');
            }

            const preparedImage = await prepareImageForOCR(imageFile);
            const attempts = getTesseractAttempts();

            let worker = null;
            let lastError = null;

            for (const attempt of attempts) {
                setScanStatus(attempt.label);
                try {
                    worker = await createSafeWorker(attempt.options, handleLogger);
                    break;
                } catch (err) {
                    lastError = err;
                }
            }

            if (!worker) {
                throw lastError || new Error('Could not initialize OCR engine on this device.');
            }

            try {
                setScanStatus('Reading receipt text...');
                const { data: { text } } = await worker.recognize(preparedImage);
                setScanStatus('Extracting UPI details...');
                setScanProgress(96);
                const parsedResult = parseUPIReceipt(text);
                setScanProgress(100);
                setScanStatus('Scan complete!');
                setTimeout(() => {
                    onScanComplete(parsedResult);
                    resetState();
                }, 400);
            } finally {
                await worker.terminate().catch(() => {});
            }
        } catch (error) {
            console.error('OCR error:', error);
            setErrorMsg(error?.message || 'OCR failed on this image. Please retry or enter manually.');
            resetState();
        }
    };

    const resetState = () => {
        setLoading(false);
        setScanProgress(0);
        setScanStatus('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (cameraInputRef.current) cameraInputRef.current.value = '';
    };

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
        setErrorMsg('');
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
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(139,92,246,0.18)' }}>
                    <Layers className="w-4 h-4 text-violet-500 dark:text-violet-400" />
                </div>
                <div className="min-w-0">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">Scan Receipt</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Upload or capture a UPI payment screenshot</p>
                </div>
            </div>

            {/* Inline Error Banner */}
            <AnimatePresence>
                {errorMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center gap-3"
                        style={{ background: 'rgba(244,63,94,0.08)', borderColor: 'rgba(244,63,94,0.28)' }}
                    >
                        <div className="flex items-start gap-2.5 flex-1 min-w-0">
                            <AlertTriangle className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                            <p className="text-xs font-medium text-rose-700 dark:text-rose-300 leading-relaxed break-words">
                                {errorMsg}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                            {lastFileRef.current && (
                                <button
                                    type="button"
                                    onClick={() => processImageText(lastFileRef.current)}
                                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-500/25 transition-colors cursor-pointer"
                                >
                                    Retry
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => { setErrorMsg(''); onScanComplete(parseUPIReceipt('')); }}
                                className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 bg-violet-500/15 text-violet-600 dark:text-violet-300 hover:bg-violet-500/25 transition-colors cursor-pointer"
                            >
                                <Edit3 className="w-3 h-3" /> Enter Manually
                            </button>
                            <button
                                type="button"
                                onClick={() => setErrorMsg('')}
                                aria-label="Dismiss error"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hidden file & camera inputs */}
            <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleChange} disabled={loading} />
            <input ref={cameraInputRef} type="file" className="hidden" accept="image/*" capture="environment" onChange={handleChange} disabled={loading} />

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
                        className="relative w-full min-h-[220px] rounded-[20px] flex flex-col items-center justify-center p-5 sm:p-6 overflow-hidden"
                        style={{ border: '1px solid rgba(139,92,246,0.25)', background: 'rgba(139,92,246,0.06)' }}
                    >
                        {/* Liquid fill */}
                        <div
                            className="absolute bottom-0 left-0 right-0 transition-all duration-300"
                            style={{
                                height: `${scanProgress}%`,
                                background: 'linear-gradient(to top, rgba(139,92,246,0.14), transparent)',
                            }}
                        />

                        {/* Laser scan line */}
                        <div className="absolute left-0 right-0 h-px animate-scan"
                            style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.8), rgba(6,182,212,0.8), transparent)', boxShadow: '0 0 12px rgba(139,92,246,0.6)' }} />

                        <div className="relative z-10 flex flex-col items-center gap-3 text-center">
                            <RefreshCw className="w-9 h-9 text-violet-500 dark:text-violet-400 animate-spin" />
                            <div>
                                <p className="font-bold text-sm text-slate-900 dark:text-white">{scanStatus}</p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Progress: {scanProgress}%</p>
                            </div>
                            {/* Progress bar */}
                            <div className="w-44 max-w-full h-1.5 rounded-full overflow-hidden bg-slate-900/10 dark:bg-white/10">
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
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.99 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className="relative w-full min-h-[220px] rounded-[20px] flex flex-col items-center justify-center p-5 sm:p-6 text-center cursor-pointer select-none transition-all"
                        style={{
                            border: isDragActive ? '2px solid rgba(139,92,246,0.7)' : '2px dashed rgba(139,92,246,0.28)',
                            background: isDragActive ? 'rgba(139,92,246,0.1)' : 'rgba(139,92,246,0.02)',
                            boxShadow: isDragActive ? '0 0 30px rgba(139,92,246,0.2), inset 0 0 30px rgba(139,92,246,0.05)' : 'none',
                        }}
                    >
                        {/* Floating icon */}
                        <motion.div
                            animate={{ y: [0, -6, 0] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shrink-0"
                            style={{ background: 'rgba(139,92,246,0.15)', boxShadow: '0 0 24px rgba(139,92,246,0.2)' }}
                        >
                            <UploadCloud className="w-7 h-7 text-violet-500 dark:text-violet-400" />
                        </motion.div>

                        <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                            Drop receipt here, or{' '}
                            <span style={{ background: 'linear-gradient(135deg,#8b5cf6,#3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                                browse
                            </span>
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-5">PhonePe, GPay, Paytm screenshots · PNG / JPG / WebP</p>

                        {/* Action buttons */}
                        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3" onClick={e => e.stopPropagation()}>
                            <motion.button
                                type="button"
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => fileInputRef.current?.click()}
                                className="btn-primary text-xs px-4 py-2.5 rounded-2xl"
                            >
                                <FileImage className="w-3.5 h-3.5 shrink-0" />
                                <span>Browse Files</span>
                            </motion.button>
                            <motion.button
                                type="button"
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => cameraInputRef.current?.click()}
                                className="btn-glass text-xs px-4 py-2.5 rounded-2xl text-slate-700 dark:text-slate-200"
                            >
                                <Camera className="w-3.5 h-3.5 shrink-0" />
                                <span>Camera</span>
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Demo Templates */}
            <div className="p-4 rounded-[18px] border border-slate-200/60 dark:border-white/[0.06] bg-white/30 dark:bg-white/[0.02] space-y-3">
                <div className="flex items-center flex-wrap gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-violet-500 dark:text-violet-400 shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-600 dark:text-slate-400">Quick Test Receipts</span>
                    <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400" style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }}>
                        Simulator
                    </span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {MOCK_RECEIPT_TEMPLATES.map((tmpl, idx) => (
                        <motion.button
                            key={idx}
                            type="button"
                            whileHover={{ scale: 1.03, y: -1 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={e => { e.stopPropagation(); triggerMockScan(tmpl.text); }}
                            disabled={loading}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl cursor-pointer transition-all disabled:opacity-40 bg-white/60 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-300 hover:border-violet-500/25"
                        >
                            <CheckCircle className="w-3 h-3 text-violet-500 shrink-0" />
                            <span>{tmpl.name}</span>
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    );
}
