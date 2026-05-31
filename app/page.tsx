export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center bg-background px-6 py-20 text-foreground">
      <div className="w-full max-w-2xl rounded-xl border border-border bg-card p-8">
        <div className="text-2xl font-semibold">News Portal</div>
        <div className="mt-2 text-sm text-muted-foreground">
          Unified dashboards for Admin, Editor, and Journalist. Public site modules will be extended next.
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="/login"
            className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Go to Login
          </a>
          <a
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-md bg-muted px-4 py-2 text-sm font-medium text-foreground hover:opacity-90"
          >
            Open Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
