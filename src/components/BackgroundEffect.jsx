import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export default function BackgroundEffect() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">

            {/* ── Base gradient ────────────────────────────────── */}
            <div
                className="absolute inset-0 transition-all duration-700"
                style={{
                    background: `
            radial-gradient(ellipse 80% 60% at 15% 20%, var(--orb1) 0%, transparent 60%),
            radial-gradient(ellipse 60% 50% at 85% 70%, var(--orb2) 0%, transparent 55%),
            radial-gradient(ellipse 50% 40% at 50% 100%, var(--orb3) 0%, transparent 60%),
            var(--bg-base)
          `,
                }}
            />

            {/* ── Floating orbs ────────────────────────────────── */}
            <motion.div
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : {
                    borderRadius: [
                        '42% 58% 70% 30% / 45% 45% 55% 55%',
                        '70% 30% 52% 48% / 60% 40% 60% 40%',
                        '28% 72% 37% 63% / 40% 60% 40% 60%',
                        '42% 58% 70% 30% / 45% 45% 55% 55%',
                    ],
                    x: [0, 40, -25, 0],
                    y: [0, -35, 35, 0],
                    scale: [1, 1.06, 0.96, 1],
                }}
                transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                    position: 'absolute',
                    top: '-15%', left: '-10%',
                    width: 'clamp(220px, 50vw, 680px)',
                    height: 'clamp(220px, 50vw, 680px)',
                    background: 'var(--orb1)',
                    filter: 'blur(64px)',
                    opacity: 0.85,
                    willChange: 'transform',
                }}
            />

            <motion.div
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : {
                    borderRadius: [
                        '50% 50% 30% 70% / 50% 60% 40% 50%',
                        '30% 70% 70% 30% / 60% 30% 70% 40%',
                        '70% 30% 50% 50% / 40% 70% 30% 60%',
                        '50% 50% 30% 70% / 50% 60% 40% 50%',
                    ],
                    x: [0, -35, 25, 0],
                    y: [0, 40, -30, 0],
                    scale: [1.05, 0.94, 1.04, 1.05],
                }}
                transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                    position: 'absolute',
                    top: '20%', right: '-12%',
                    width: 'clamp(200px, 46vw, 620px)',
                    height: 'clamp(200px, 46vw, 620px)',
                    background: 'var(--orb2)',
                    filter: 'blur(72px)',
                    opacity: 0.75,
                    willChange: 'transform',
                }}
            />

            <motion.div
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : {
                    x: [0, 20, -15, 0],
                    y: [0, -25, 30, 0],
                    scale: [1, 1.05, 0.97, 1],
                }}
                transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
                style={{
                    position: 'absolute',
                    bottom: '-10%', left: '20%',
                    width: 'clamp(180px, 38vw, 520px)',
                    height: 'clamp(180px, 38vw, 520px)',
                    borderRadius: '60% 40% 50% 50% / 50% 50% 60% 40%',
                    background: 'var(--orb3)',
                    filter: 'blur(60px)',
                    opacity: 0.65,
                    willChange: 'transform',
                }}
            />

            <motion.div
                aria-hidden="true"
                animate={prefersReducedMotion ? undefined : {
                    x: [0, -18, 24, 0],
                    y: [0, 28, -20, 0],
                    scale: [0.96, 1.08, 0.98, 0.96],
                }}
                transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut', delay: 8 }}
                style={{
                    position: 'absolute',
                    top: '55%', left: '55%',
                    width: 'clamp(160px, 32vw, 440px)',
                    height: 'clamp(160px, 32vw, 440px)',
                    borderRadius: '40% 60% 60% 40% / 55% 45% 55% 45%',
                    background: 'var(--orb4)',
                    filter: 'blur(55px)',
                    opacity: 0.60,
                    willChange: 'transform',
                }}
            />

            {/* ── Noise texture overlay ─────────────────────────── */}
            <div
                className="absolute inset-0 opacity-[0.025] mix-blend-overlay"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                    backgroundRepeat: 'repeat',
                    backgroundSize: '128px 128px',
                }}
            />
        </div>
    );
}
