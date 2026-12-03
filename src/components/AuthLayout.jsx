import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import OTPInput from './OTPInput';
import BackgroundEffect from './BackgroundEffect';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, ArrowRight, ArrowLeft, Droplets, ShieldCheck, RefreshCw, Info } from 'lucide-react';

const STEP = { PHONE: 'phone', OTP: 'otp' };

export default function AuthLayout() {
    const { sendOtp, verifyOtp } = useAuth();

    const [step, setStep] = useState(STEP.PHONE);
    const [phone, setPhone] = useState('');
    const [name, setName] = useState('');
    const [otp, setOtp] = useState('');
    const [devCode, setDevCode] = useState('');   // shown in dev toast
    const [loading, setLoading] = useState(false);
    const [otpError, setOtpError] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // ── Step 1: Send OTP ──────────────────────────────────────────
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length < 10) {
            setErrorMsg('Please enter a valid 10-digit phone number.');
            return;
        }
        setLoading(true);
        try {
            const code = await sendOtp(cleaned);
            setDevCode(code);          // dev toast
            setStep(STEP.OTP);
            setSuccessMsg(`OTP sent to +91 ${cleaned}!`);
        } catch (err) {
            setErrorMsg(err.message);
        } finally {
            setLoading(false);
        }
    };

    // ── Step 2: Verify OTP ────────────────────────────────────────
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setOtpError(false);
        if (otp.length < 6) {
            setOtpError(true);
            setErrorMsg('Please enter all 6 digits.');
            return;
        }
        setLoading(true);
        try {
            await verifyOtp(phone.replace(/\D/g, ''), otp, name);
        } catch (err) {
            setErrorMsg(err.message);
            setOtpError(true);
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setOtp('');
        setErrorMsg('');
        setOtpError(false);
        setLoading(true);
        try {
            const code = await sendOtp(phone.replace(/\D/g, ''));
            setDevCode(code);
            setSuccessMsg('New OTP sent!');
        } catch (err) {
            setErrorMsg(err.message);
        } finally {
            setLoading(false);
        }
    };

    const variants = {
        enter: (dir) => ({ opacity: 0, x: dir > 0 ? 60 : -60, scale: 0.96 }),
        center: { opacity: 1, x: 0, scale: 1 },
        exit: (dir) => ({ opacity: 0, x: dir > 0 ? -60 : 60, scale: 0.96 }),
    };
    const dir = step === STEP.OTP ? 1 : -1;

    return (
        <div className={`min-h-[100dvh] flex flex-col items-center justify-center px-4 relative transition-all ${devCode ? 'pt-20 pb-8' : 'py-8'}`}>
            <BackgroundEffect />

            {/* ── Dev OTP Toast ────────────────────────────────── */}
            <AnimatePresence>
                {devCode && (
                    <motion.div
                        key="dev-toast"
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                        className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl glass-panel"
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            <Info className="w-4 h-4 text-amber-400 shrink-0" />
                            <span className="text-xs sm:text-sm font-medium truncate" style={{ color: 'var(--text-secondary)' }}>
                                Dev OTP:
                            </span>
                            <span className="text-base sm:text-lg font-extrabold tracking-widest shrink-0" style={{ color: 'var(--accent-violet)' }}>
                                {devCode}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDevCode('')}
                            aria-label="Close OTP notice"
                            className="p-1 text-xs opacity-60 hover:opacity-100 transition-opacity shrink-0 cursor-pointer"
                            style={{ color: 'var(--text-tertiary)' }}
                        >✕</button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Auth Card ─────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
                className="w-full max-w-sm glass-panel rounded-[26px] sm:rounded-[32px] p-5 sm:p-8 relative overflow-hidden"
            >
                {/* Top shine bar */}
                <div className="absolute top-0 left-8 right-8 h-[1px] rounded-full"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)' }}
                />

                {/* Logo */}
                <div className="flex flex-col items-center gap-2 mb-8">
                    <motion.div
                        animate={{ rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-14 h-14 rounded-2xl flex items-center justify-center"
                        style={{ background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)', boxShadow: '0 0 30px rgba(139,92,246,0.45)' }}
                    >
                        <Droplets className="w-7 h-7 text-white" />
                    </motion.div>
                    <h1 className="text-2xl font-extrabold gradient-text mt-1">LiquiTrack</h1>
                    <p className="text-sm text-center" style={{ color: 'var(--text-tertiary)' }}>
                        {step === STEP.PHONE ? 'Sign in with your phone number' : 'Enter the code we sent you'}
                    </p>
                </div>

                {/* Step progress dots */}
                <div className="flex justify-center gap-2 mb-7">
                    {[STEP.PHONE, STEP.OTP].map((s) => (
                        <motion.div
                            key={s}
                            animate={{ width: step === s ? 28 : 8 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                            className="h-2 rounded-full"
                            style={{ background: step === s ? 'var(--accent-violet)' : 'rgba(139,92,246,0.2)' }}
                        />
                    ))}
                </div>

                {/* ── Step Content ─────────────────────────────────── */}
                <AnimatePresence mode="wait" custom={dir}>
                    {step === STEP.PHONE ? (
                        <motion.form
                            key="phone-step"
                            custom={dir}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
                            onSubmit={handleSendOtp}
                            className="flex flex-col gap-4"
                        >
                            {/* Name field */}
                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                                    Your name (optional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Krishna"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    className="glass-input"
                                />
                            </div>

                            {/* Phone field */}
                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                                    Phone number
                                </label>
                                <div className="flex gap-2">
                                    <div
                                        className="flex items-center gap-1.5 px-3 rounded-2xl shrink-0 text-sm font-semibold glass-input"
                                        style={{ width: 'auto', padding: '0.725rem 0.875rem' }}
                                    >
                                        <span>🇮🇳</span>
                                        <span style={{ color: 'var(--text-secondary)' }}>+91</span>
                                    </div>
                                    <input
                                        type="tel"
                                        inputMode="numeric"
                                        placeholder="98765 43210"
                                        value={phone}
                                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        className="glass-input flex-1"
                                        required
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {errorMsg && (
                                <motion.p
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-xs font-medium text-rose-400"
                                >
                                    {errorMsg}
                                </motion.p>
                            )}

                            <button type="submit" disabled={loading} className="btn-primary w-full mt-1">
                                {loading ? (
                                    <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                ) : (
                                    <>
                                        <Phone className="w-4 h-4 shrink-0" />
                                        <span>Send OTP</span>
                                        <ArrowRight className="w-4 h-4 shrink-0" />
                                    </>
                                )}
                            </button>

                            <div className="flex items-center gap-2 mt-1">
                                <ShieldCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-teal)' }} />
                                <p className="text-[0.7rem]" style={{ color: 'var(--text-tertiary)' }}>
                                    Your data stays <strong>on your device</strong>. No servers involved.
                                </p>
                            </div>
                        </motion.form>
                    ) : (
                        <motion.form
                            key="otp-step"
                            custom={dir}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
                            onSubmit={handleVerifyOtp}
                            className="flex flex-col gap-5"
                        >
                            <p className="text-sm text-center" style={{ color: 'var(--text-secondary)' }}>
                                Sent to <strong style={{ color: 'var(--text-primary)' }}>+91 {phone}</strong>
                            </p>

                            <OTPInput value={otp} onChange={setOtp} error={otpError} disabled={loading} />

                            {successMsg && !errorMsg && (
                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    className="text-xs text-center font-medium text-emerald-400">
                                    {successMsg}
                                </motion.p>
                            )}
                            {errorMsg && (
                                <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                                    className="text-xs text-center font-medium text-rose-400">
                                    {errorMsg}
                                </motion.p>
                            )}

                            <button type="submit" disabled={loading || otp.length < 6} className="btn-primary w-full">
                                {loading ? (
                                    <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                ) : (
                                    <>
                                        <ShieldCheck className="w-4 h-4" />
                                        Verify & Sign In
                                    </>
                                )}
                            </button>

                            <div className="flex items-center justify-between mt-1">
                                <button
                                    type="button"
                                    onClick={() => { setStep(STEP.PHONE); setErrorMsg(''); setOtp(''); setOtpError(false); setDevCode(''); }}
                                    className="flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-80"
                                    style={{ color: 'var(--text-tertiary)' }}
                                >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    Change number
                                </button>
                                <button
                                    type="button"
                                    onClick={handleResend}
                                    disabled={loading}
                                    className="flex items-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-80"
                                    style={{ color: 'var(--accent-violet)' }}
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    Resend OTP
                                </button>
                            </div>
                        </motion.form>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}
