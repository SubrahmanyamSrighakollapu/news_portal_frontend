const headlines = [
    'Loading your newsroom...',
    'Fetching latest stories...',
    'Preparing editorial dashboard...',
    'Syncing breaking news...',
];

export const NewsLoader = ({ message, fullScreen = true }: { message?: string; fullScreen?: boolean }) => {
    return (
        <div className={`flex flex-col items-center justify-center gap-8 bg-background ${fullScreen ? 'min-h-screen' : 'h-full min-h-[400px]'}`}>

            {/* Newspaper icon animation */}
            <div className="relative flex items-center justify-center">
                {/* Outer pulse ring */}
                <span className="absolute inline-flex h-20 w-20 animate-ping rounded-full bg-brand/10" style={{ animationDuration: '2s' }} />

                {/* Paper icon */}
                <div
                    className="relative flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg"
                    style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}
                >
                    {/* Animated lines inside the paper */}
                    <div className="flex flex-col gap-1.5 px-2.5">
                        <div className="h-1 w-8 animate-pulse rounded-full bg-white/90" style={{ animationDelay: '0ms' }} />
                        <div className="h-1 w-6 animate-pulse rounded-full bg-white/60" style={{ animationDelay: '150ms' }} />
                        <div className="h-1 w-7 animate-pulse rounded-full bg-white/60" style={{ animationDelay: '300ms' }} />
                        <div className="h-1 w-5 animate-pulse rounded-full bg-white/40" style={{ animationDelay: '450ms' }} />
                    </div>

                    {/* Live dot */}
                    <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500">
                        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" style={{ animationDuration: '1s' }} />
                    </span>
                </div>
            </div>

            {/* Brand */}
            <div className="text-center">
                <div className="text-xs font-black uppercase tracking-[0.3em] text-brand">
                    News Portal
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                    {message ?? 'Loading your newsroom...'}
                </div>
            </div>

            {/* Ticker bar */}
            <div className="w-72 overflow-hidden rounded-full border border-border bg-muted">
                <div
                    className="flex whitespace-nowrap text-[10px] font-medium uppercase tracking-widest text-muted-foreground"
                    style={{
                        animation: 'news-ticker 6s linear infinite',
                        paddingLeft: '100%'
                    }}
                >
                    {headlines.join('   ·   ')}
                </div>
            </div>

            <style>{`
                @keyframes news-ticker {
                    0%   { transform: translateX(0); }
                    100% { transform: translateX(-100%); }
                }
            `}</style>
        </div>
    );
};
