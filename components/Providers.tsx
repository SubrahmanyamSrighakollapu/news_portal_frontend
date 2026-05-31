'use client';

import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ToastProvider } from '@/context/ToastContext';

export const Providers = ({
    children
}: {
    children: React.ReactNode;
}) => {
    return (
        <ThemeProvider>
            <ToastProvider>
                <AuthProvider>{children}</AuthProvider>
            </ToastProvider>
        </ThemeProvider>
    );
};
