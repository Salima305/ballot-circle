import { useNavigate } from "react-router-dom";
import { ELECTION_STATUS, statusInfo } from "../../utils/statusLabels";

function RecentElectionCard({ election }) {
  const navigate = useNavigate();

  const statusLabel = statusInfo(ELECTION_STATUS, election.status).label;

  return (
    <div className="flex h-full flex-col rounded-xl border border-[#e5dccb] bg-[#fcfaf5] p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#fff4c2] px-3 py-1 text-xs font-semibold text-[#8a6500]">
          {statusLabel}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold text-[#06284d]">
        {election.title}
      </h3>

      {election.description && (
        <p className="mt-2 line-clamp-2 text-sm text-gray-500">
          {election.description}
        </p>
      )}

      <div className="mt-4 space-y-3 border-t border-[#ebe5da] pt-4 text-sm">
        <div>
          <p className="font-semibold text-[#374151]">Candidate Application</p>
          <p className="mt-1 text-gray-500">
            {new Date(election.candidateApplicationStart).toLocaleDateString()}{" "}
            → {new Date(election.candidateApplicationEnd).toLocaleDateString()}
          </p>
        </div>

        <div>
          <p className="font-semibold text-[#374151]">Voting</p>
          <p className="mt-1 text-gray-500">
            {new Date(election.votingStart).toLocaleDateString()} →{" "}
            {new Date(election.votingEnd).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => navigate(`/teacher/elections/${election._id}`)}
          className="w-full rounded-lg bg-[#06284d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
        >
          View Details
        </button>
      </div>
    </div>
  );
}

export default RecentElectionCard;
