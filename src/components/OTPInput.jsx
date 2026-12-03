import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const BOX_COUNT = 6;

function toDigits(val) {
    const arr = (val || '').split('').slice(0, BOX_COUNT);
    while (arr.length < BOX_COUNT) arr.push('');
    return arr;
}

export default function OTPInput({ value = '', onChange, error = false, disabled = false }) {
    const [digits, setDigits] = useState(() => toDigits(value));
    const refs = useRef([]);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    // Reset internal boxes when parent clears value (e.g. Resend OTP)
    useEffect(() => {
        if (value === '' && digits.some(Boolean)) {
            setDigits(toDigits(''));
        }
    }, [value]);

    // Keep parent in sync
    useEffect(() => {
        onChangeRef.current?.(digits.join(''));
    }, [digits]);

    // If error flips to true, shake all boxes
    const [shake, setShake] = useState(false);
    useEffect(() => {
        if (error) {
            setShake(true);
            const t = setTimeout(() => setShake(false), 600);
            return () => clearTimeout(t);
        }
    }, [error]);

    const handleKeyDown = (e, idx) => {
        if (e.key === 'Backspace') {
            e.preventDefault();
            if (digits[idx]) {
                const next = [...digits];
                next[idx] = '';
                setDigits(next);
            } else if (idx > 0) {
                refs.current[idx - 1]?.focus();
                const next = [...digits];
                next[idx - 1] = '';
                setDigits(next);
            }
        } else if (e.key === 'ArrowLeft' && idx > 0) {
            refs.current[idx - 1]?.focus();
        } else if (e.key === 'ArrowRight' && idx < BOX_COUNT - 1) {
            refs.current[idx + 1]?.focus();
        }
    };

    const handleChange = (e, idx) => {
        const raw = e.target.value.replace(/\D/g, '');
        if (!raw) return;

        // Handle paste (multiple digits)
        if (raw.length > 1) {
            const chars = raw.split('').slice(0, BOX_COUNT - idx);
            const next = [...digits];
            chars.forEach((c, i) => { if (idx + i < BOX_COUNT) next[idx + i] = c; });
            setDigits(next);
            const focusIdx = Math.min(idx + chars.length, BOX_COUNT - 1);
            refs.current[focusIdx]?.focus();
            return;
        }

        const next = [...digits];
        next[idx] = raw[0];
        setDigits(next);
        if (idx < BOX_COUNT - 1) refs.current[idx + 1]?.focus();
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, BOX_COUNT);
        const next = [...digits];
        pasted.split('').forEach((c, i) => { next[i] = c; });
        setDigits(next);
        const focusIdx = Math.min(pasted.length, BOX_COUNT - 1);
        refs.current[focusIdx]?.focus();
    };

    return (
        <motion.div
            className="flex gap-1.5 sm:gap-2.5 justify-center w-full"
            animate={shake ? { x: [-6, 6, -5, 5, -3, 3, 0] } : { x: 0 }}
            transition={{ duration: 0.5 }}
        >
            {digits.map((d, idx) => (
                <motion.input
                    key={idx}
                    ref={el => (refs.current[idx] = el)}
                    type="text"
                    inputMode="numeric"
                    pattern="\d*"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    maxLength={1}
                    value={d}
                    disabled={disabled}
                    onKeyDown={e => handleKeyDown(e, idx)}
                    onChange={e => handleChange(e, idx)}
                    onPaste={handlePaste}
                    onFocus={e => e.target.select()}
                    whileFocus={{ scale: 1.08 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                    className={[
                        'flex-1 min-w-0 max-w-[44px] h-12 sm:h-14 text-center text-lg sm:text-xl font-bold rounded-xl sm:rounded-2xl outline-none',
                        'otp-box',
                        error ? 'otp-box--error' : '',
                        d ? 'otp-box--filled' : '',
                    ].join(' ')}
                />
            ))}
        </motion.div>
    );
}
