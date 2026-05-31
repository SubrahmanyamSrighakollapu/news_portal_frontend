'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState
} from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

type ThemeState = {
    mode: ThemeMode;
    setMode: (mode: ThemeMode) => void;
    toggle: () => void;
};

const STORAGE_KEY = 'news_portal_theme';

const ThemeContext = createContext<ThemeState | null>(null);

const applyTheme = (mode: ThemeMode) => {
    const root = document.documentElement;
    const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const isDark = mode === 'dark' || (mode === 'system' && systemDark);
    root.dataset.theme = isDark ? 'dark' : 'light';
};

export const ThemeProvider = ({
    children
}: {
    children: React.ReactNode;
}) => {
    const [mode, setModeState] = useState<ThemeMode>('system');

    useEffect(() => {
        const saved = (localStorage.getItem(STORAGE_KEY) as ThemeMode) || 'system';
        setModeState(saved);
        applyTheme(saved);
    }, []);

    useEffect(() => {
        if (mode === 'system') {
            const media = window.matchMedia('(prefers-color-scheme: dark)');
            const handler = () => applyTheme('system');
            media.addEventListener('change', handler);
            return () => media.removeEventListener('change', handler);
        }
    }, [mode]);

    const setMode = useCallback((m: ThemeMode) => {
        setModeState(m);
        localStorage.setItem(STORAGE_KEY, m);
        applyTheme(m);
    }, []);

    const toggle = useCallback(() => {
        setMode(mode === 'dark' ? 'light' : 'dark');
    }, [mode, setMode]);

    const value = useMemo(
        () => ({
            mode,
            setMode,
            toggle
        }),
        [mode, setMode, toggle]
    );

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const ctx = useContext(ThemeContext);
    if (!ctx) {
        throw new Error('ThemeProvider is missing');
    }
    return ctx;
};

