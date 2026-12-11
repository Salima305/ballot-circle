// Previous / Next controls with "Showing 1–10 of 23". Used by every
// paginated list. `pagination` is the object the API returns.
function Pagination({ pagination, onPageChange, itemLabel = "items" }) {
  const { page, limit, total, totalPages } = pagination;
  if (!total) return null;

  const firstShown = (page - 1) * limit + 1;
  const lastShown = Math.min(page * limit, total);

  return (
    <nav
      aria-label={`${itemLabel} pages`}
      className="mt-4 flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-[#6b7280]">
        Showing {firstShown}–{lastShown} of {total} {itemLabel}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded-lg border border-[#d9d3c5] bg-[#fffdf8] px-4 py-2 text-sm font-semibold text-[#06284d] hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <span className="px-2 text-sm text-[#374151]">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="rounded-lg border border-[#d9d3c5] bg-[#fffdf8] px-4 py-2 text-sm font-semibold text-[#06284d] hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </nav>
  );
}

export default Pagination;
