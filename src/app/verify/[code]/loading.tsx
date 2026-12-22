export default function VerifyCodeLoading() {
  return (
    <main
      id="main-content"
      aria-busy="true"
      className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12"
    >
      <div role="status" className="sr-only">
        Verifying credential record…
      </div>

      <div className="mb-6 space-y-2.5">
        <div className="h-4 w-40 animate-pulse rounded-full bg-surface-muted" />
        <div className="h-8 w-56 animate-pulse rounded-xl bg-surface-muted" />
      </div>

      <div className="overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface px-6 py-5 sm:px-8">
          <div className="h-7 w-44 animate-pulse rounded-full bg-surface-muted" />
          <div className="h-4 w-36 animate-pulse rounded-full bg-surface-muted" />
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_236px]">
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="h-3 w-48 animate-pulse rounded-full bg-surface-muted" />
              <div className="h-8 w-72 max-w-full animate-pulse rounded-xl bg-surface-muted" />
              <div className="h-4 w-64 max-w-full animate-pulse rounded-full bg-surface-muted" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="h-12 animate-pulse rounded-xl bg-surface-muted" />
              <div className="h-12 animate-pulse rounded-xl bg-surface-muted" />
              <div className="h-12 animate-pulse rounded-xl bg-surface-muted" />
              <div className="h-12 animate-pulse rounded-xl bg-surface-muted" />
            </div>
            <div className="h-20 animate-pulse rounded-2xl bg-surface-muted" />
          </div>
          <div className="mx-auto h-[230px] w-[212px] animate-pulse rounded-2xl bg-surface-muted" />
        </div>
      </div>
    </main>
  );
}
