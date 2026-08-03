import React from 'react';
import { motion } from 'framer-motion';

export default function BackgroundEffect() {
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
                animate={{
                    borderRadius: [
                        '42% 58% 70% 30% / 45% 45% 55% 55%',
                        '70% 30% 52% 48% / 60% 40% 60% 40%',
                        '28% 72% 37% 63% / 40% 60% 40% 60%',
                        '42% 58% 70% 30% / 45% 45% 55% 55%',
                    ],
                    x: [0, 60, -40, 0],
                    y: [0, -50, 55, 0],
                    scale: [1, 1.08, 0.95, 1],
                    rotate: [0, 120, 240, 360],
                }}
                transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                    position: 'absolute',
                    top: '-18%', left: '-10%',
                    width: '55vw', height: '55vw',
                    background: 'var(--orb1)',
                    filter: 'blur(80px)',
                    opacity: 0.85,
                }}
            />

            <motion.div
                aria-hidden="true"
                animate={{
                    borderRadius: [
                        '50% 50% 30% 70% / 50% 60% 40% 50%',
                        '30% 70% 70% 30% / 60% 30% 70% 40%',
                        '70% 30% 50% 50% / 40% 70% 30% 60%',
                        '50% 50% 30% 70% / 50% 60% 40% 50%',
                    ],
                    x: [0, -50, 30, 0],
                    y: [0, 60, -40, 0],
                    scale: [1.1, 0.92, 1.05, 1.1],
                    rotate: [0, -150, -300, -360],
                }}
                transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                    position: 'absolute',
                    top: '20%', right: '-14%',
                    width: '50vw', height: '50vw',
                    background: 'var(--orb2)',
                    filter: 'blur(90px)',
                    opacity: 0.75,
                }}
            />

            <motion.div
                aria-hidden="true"
                animate={{
                    x: [0, 25, -15, 0],
                    y: [0, -30, 40, 0],
                    scale: [1, 1.06, 0.97, 1],
                }}
                transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
                style={{
                    position: 'absolute',
                    bottom: '-10%', left: '25%',
                    width: '40vw', height: '40vw',
                    borderRadius: '60% 40% 50% 50% / 50% 50% 60% 40%',
                    background: 'var(--orb3)',
                    filter: 'blur(70px)',
                    opacity: 0.65,
                }}
            />

            <motion.div
                aria-hidden="true"
                animate={{
                    x: [0, -20, 30, 0],
                    y: [0, 35, -25, 0],
                    scale: [0.95, 1.1, 0.98, 0.95],
                }}
                transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut', delay: 8 }}
                style={{
                    position: 'absolute',
                    top: '55%', left: '55%',
                    width: '35vw', height: '35vw',
                    borderRadius: '40% 60% 60% 40% / 55% 45% 55% 45%',
                    background: 'var(--orb4)',
                    filter: 'blur(65px)',
                    opacity: 0.60,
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
