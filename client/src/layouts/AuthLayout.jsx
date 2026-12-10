// The frame shared by every auth page: login, register, activation and the
// forgot / verify / reset password pages. Each page passes only its own
// title, subtitle, form (children) and optional footer links.
function AuthLayout({ title, subtitle, children, footer, wide = false }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f4eb] text-[#06284d]">
      <header className="border-b border-[#ddd6c7] bg-[#fbfaf6]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#06284d] text-xs font-bold text-white">
              B
            </div>

            <div>
              <p className="text-sm font-bold leading-none text-[#06284d]">
                BallotCircle
              </p>

              <p className="mt-1 text-[9px] uppercase tracking-wide text-[#8a8478]">
                Campus Election Services
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center overflow-hidden">
        {/* Notebook-page background: ruled lines, margin line and doodles */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0px, transparent 39px, #e7e1d5 40px)",
            }}
          />

          <div className="absolute bottom-0 left-[8%] top-0 border-l border-[#e8b6b6] opacity-50" />

          <span className="absolute left-[5%] top-[15%] h-2 w-2 rounded-full bg-[#d8d1c2]" />
          <span className="absolute left-[13%] top-[32%] h-1.5 w-1.5 rounded-full bg-[#d8d1c2]" />
          <span className="absolute right-[12%] top-[18%] h-2 w-2 rounded-full bg-[#d8d1c2]" />
          <span className="absolute right-[7%] bottom-[25%] h-1.5 w-1.5 rounded-full bg-[#d8d1c2]" />

          <div className="absolute left-[13%] top-[22%] rotate-12 text-4xl text-[#e8dfcf]">
            ✎
          </div>
          <div className="absolute right-[14%] top-[26%] -rotate-12 text-4xl text-[#e8dfcf]">
            ◇
          </div>
          <div className="absolute bottom-[18%] left-[14%] rotate-12 text-3xl text-[#e8dfcf]">
            ◫
          </div>
          <div className="absolute bottom-[20%] right-[13%] -rotate-12 text-3xl text-[#e8dfcf]">
            ✦
          </div>
        </div>

        {/* The card: the only part that changed */}
        <div className="relative flex w-full justify-center px-4 py-6">
          <div
            className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-2xl border border-[#e5dccb] bg-[#fffdf8] p-6 shadow-sm sm:p-8`}
          >
            <h1 className="text-2xl font-bold">{title}</h1>
            {subtitle && (
              <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
            )}

            <div className="mt-6">{children}</div>

            {footer && (
              <div className="mt-6 space-y-1 border-t border-[#efe8da] pt-4 text-center text-sm text-gray-600">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-[#ddd6c7] bg-[#fbfaf6] py-3 text-center text-[9px] text-[#8a8478]">
        <span>BallotCircle</span>
        <span className="mx-2">•</span>
      </footer>
    </div>
  );
}

export default AuthLayout;
