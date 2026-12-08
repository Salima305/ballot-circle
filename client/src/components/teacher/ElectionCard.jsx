import { useNavigate } from "react-router-dom";

function ElectionCard({ election }) {
  const statusStyles = {
    draft: "border-[#d6c9a8] bg-[#f5efe1] text-[#795f20]",
    application_open: "border-[#e5b65c] bg-[#fff4d6] text-[#8a5a00]",
    review: "border-[#c9b8df] bg-[#f3edf9] text-[#68458a]",
    voting_open: "border-[#9fc5a8] bg-[#edf7ef] text-[#35633e]",
    closed: "border-[#d2cec5] bg-[#efede9] text-[#66615a]",
    cancelled: "border-[#e0b5b5] bg-[#f9eded] text-[#8a3f3f]",
  };
  const statusLabel = election.status.replace("_", " ").toUpperCase();
  const currentStatusStyle =
    statusStyles[election.status] ||
    "border-[#d3ccbd] bg-[#f5f2eb] text-[#5f5a51]";
  const navigate = useNavigate();
  return (
    <article className="border border-[#d8d0c0] bg-[#fffdf7] p-5 shadow-[0_2px_8px_rgba(6,40,77,0.06)]">
      <div className="flex items-center justify-between gap-3 border-b border-[#e5dfd2] pb-3">
        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${currentStatusStyle}`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="py-5">
        <h3 className="text-xl font-bold tracking-tight text-[#06284d]">
          {election.title}
        </h3>

        {election.description && (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b7280]">
            {election.description}
          </p>
        )}
      </div>

      <div className="border-y border-[#e5dfd2] bg-[#f8f4ea] px-4 py-2">
        <div className="divide-y divide-[#e2dacb]">
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-xs text-[#716b61]">
              Candidate Application Start
            </span>
            <span className="text-xs font-semibold text-[#374151]">
              {new Date(election.candidateApplicationStart).toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-xs text-[#716b61]">
              Candidate Application End
            </span>
            <span className="text-xs font-semibold text-[#374151]">
              {new Date(election.candidateApplicationEnd).toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-xs text-[#716b61]">Voting Start</span>
            <span className="text-xs font-semibold text-[#374151]">
              {new Date(election.votingStart).toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-xs text-[#716b61]">Voting End</span>
            <span className="text-xs font-semibold text-[#374151]">
              {new Date(election.votingEnd).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate(`/teacher/elections/${election._id}`)}
            className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
          >
            View Details
          </button>

          {election.status === "draft" && (
            <button
              type="button"
              onClick={() => {
                const editUrl = `/teacher/elections/${election._id}/edit`;

                console.log("EDIT URL:", editUrl);

                navigate(editUrl);
              }}
              className="rounded-lg bg-[#b7791f] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
            >
              Edit
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default ElectionCard;
