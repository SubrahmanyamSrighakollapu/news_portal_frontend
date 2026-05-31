type JwtPayload = Record<string, unknown>;

const base64UrlDecode = (value: string) => {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        '='
    );

    if (typeof window === 'undefined') {
        return Buffer.from(padded, 'base64').toString('utf-8');
    }

    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
};

export const decodeJwtPayload = <T extends JwtPayload = JwtPayload>(
    token: string
): T | null => {
    try {
        const parts = token.split('.');
        if (parts.length < 2) return null;
        const json = base64UrlDecode(parts[1]);
        return JSON.parse(json) as T;
    } catch {
        return null;
    }
};
