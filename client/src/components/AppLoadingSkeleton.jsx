// Shown while the app checks the login with the server (AuthInitializer).
// A grey "outline" of the page that is about to appear, with a light
// sweeping shimmer, so the screen never looks blank or broken.
// Dashboard pages get a sidebar + cards outline; login and kiosk pages
// get a centred card outline.

const Bar = ({ className = "" }) => (
  <div className={`shimmer rounded-lg bg-[#e8e1d1] ${className}`} />
);

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <aside className="hidden w-64 shrink-0 bg-[#06284d] p-6 md:block">
        <div className="shimmer shimmer-dark h-7 w-36 rounded-lg bg-white/10" />
        <div className="shimmer shimmer-dark mt-2 h-3 w-24 rounded bg-white/10" />
        <div className="mt-10 space-y-4">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="shimmer shimmer-dark h-9 rounded-lg bg-white/10"
            />
          ))}
        </div>
      </aside>

      <main className="flex-1 p-6">
        <div className="mx-auto max-w-6xl">
          <Bar className="h-3 w-32" />
          <Bar className="mt-3 h-8 w-64" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((card) => (
              <div
                key={card}
                className="rounded-2xl border border-[#e5dccb] bg-[#fffdf8] p-5"
              >
                <Bar className="h-4 w-24" />
                <Bar className="mt-4 h-7 w-16" />
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border border-[#e5dccb] bg-[#fffdf8] p-5">
            {[1, 2, 3, 4].map((row) => (
              <Bar key={row} className="mb-4 h-5 w-full last:mb-0" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f3e8] p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#e5dccb] bg-[#fffdf8] p-8">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-[#06284d]" />
        <Bar className="mx-auto mt-5 h-7 w-44" />
        <Bar className="mt-8 h-11 w-full" />
        <Bar className="mt-4 h-11 w-full" />
        <div className="shimmer mt-6 h-12 w-full rounded-lg bg-[#06284d]/80" />
      </div>
    </div>
  );
}

function AppLoadingSkeleton() {
  const path = window.location.pathname;
  const isDashboard = path.startsWith("/teacher") || path.startsWith("/student");

  return (
    <div role="status" aria-label="Loading">
      {isDashboard ? <DashboardSkeleton /> : <CardSkeleton />}
    </div>
  );
}

export default AppLoadingSkeleton;
