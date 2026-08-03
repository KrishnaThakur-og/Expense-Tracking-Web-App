import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Simulated OTP store (localStorage key: liquitrack_otp_<phone>)
// In production, replace with a real SMS gateway like Twilio.

function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashPhone(phone) {
    // Normalise: strip spaces/dashes, keep digits and leading +
    return phone.replace(/[\s\-().]/g, '');
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const session = localStorage.getItem('liquitrack_session');
        if (session) {
            try { setUser(JSON.parse(session)); } catch { localStorage.removeItem('liquitrack_session'); }
        }
        setLoading(false);
    }, []);

    // ── Internal helpers ──────────────────────────────────────────
    const getUsers = () => {
        try { return JSON.parse(localStorage.getItem('liquitrack_users') || '[]'); } catch { return []; }
    };
    const saveUsers = (users) => localStorage.setItem('liquitrack_users', JSON.stringify(users));

    // ── sendOtp ───────────────────────────────────────────────────
    /**
     * Generate a 6-digit OTP for the given phone number and store it
     * in localStorage with a 5-minute expiry.
     * Returns the code so the UI can display it as a dev-mode toast.
     */
    const sendOtp = async (phone) => {
        await new Promise(r => setTimeout(r, 600)); // simulate network
        const key = hashPhone(phone);
        const code = generateOtp();
        const payload = {
            code,
            phone: key,
            expiresAt: Date.now() + 5 * 60 * 1000, // 5 min
        };
        localStorage.setItem(`liquitrack_otp_${key}`, JSON.stringify(payload));
        return code; // returned so UI can show it in a dev toast
    };

    // ── verifyOtp ─────────────────────────────────────────────────
    /**
     * Verify the OTP entered by the user.
     * On success: creates the user if new, sets the session.
     * Returns the session user object.
     */
    const verifyOtp = async (phone, code, name = '') => {
        await new Promise(r => setTimeout(r, 500));
        const key = hashPhone(phone);
        const stored = localStorage.getItem(`liquitrack_otp_${key}`);

        if (!stored) throw new Error('No OTP found. Please request a new one.');

        const payload = JSON.parse(stored);

        if (Date.now() > payload.expiresAt) {
            localStorage.removeItem(`liquitrack_otp_${key}`);
            throw new Error('OTP has expired. Please request a new one.');
        }

        if (payload.code !== code.trim()) {
            throw new Error('Incorrect OTP. Please try again.');
        }

        // OTP valid — clean up
        localStorage.removeItem(`liquitrack_otp_${key}`);

        // Find or create user
        const users = getUsers();
        let existingUser = users.find(u => u.phone === key);

        if (!existingUser) {
            existingUser = {
                id: Math.random().toString(36).substr(2, 9),
                name: name || `User ${key.slice(-4)}`,
                phone: key,
                monthlyBudget: 10000,
                createdAt: new Date().toISOString(),
            };
            users.push(existingUser);
            saveUsers(users);
        }

        const sessionUser = {
            id: existingUser.id,
            name: existingUser.name,
            phone: existingUser.phone,
            monthlyBudget: existingUser.monthlyBudget,
        };

        localStorage.setItem('liquitrack_session', JSON.stringify(sessionUser));
        setUser(sessionUser);
        return sessionUser;
    };

    // ── logout ────────────────────────────────────────────────────
    const logout = () => {
        localStorage.removeItem('liquitrack_session');
        setUser(null);
    };

    // ── updateProfile ─────────────────────────────────────────────
    const updateProfile = (name, phone, monthlyBudget) => {
        if (!user) return;
        const updated = { ...user, name, phone: hashPhone(phone || user.phone), monthlyBudget: Number(monthlyBudget) };
        localStorage.setItem('liquitrack_session', JSON.stringify(updated));
        setUser(updated);

        const users = getUsers();
        const idx = users.findIndex(u => u.id === user.id);
        if (idx !== -1) {
            users[idx] = { ...users[idx], name, monthlyBudget: Number(monthlyBudget) };
            saveUsers(users);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, sendOtp, verifyOtp, logout, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
    return ctx;
}
