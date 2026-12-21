export default function Loading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-surface-white"
      role="status"
      aria-label="Loading SoloNova"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-forest" />
        <span className="text-xs font-medium text-ink-muted">Loading...</span>
      </div>
    </div>
  );
}
