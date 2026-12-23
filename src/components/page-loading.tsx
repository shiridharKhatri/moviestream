export const PageLoading = () => (
  <div aria-busy="true" className="min-h-svh">
    <span role="status" className="sr-only">Loading</span>
    <div className="h-[80svh] animate-pulse bg-linear-to-t from-ink to-card" />
    <div className="mx-auto h-15 max-w-2xl animate-pulse rounded-full bg-card" />
  </div>
);
