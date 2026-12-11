import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";
import {
  ELECTION_STATUS,
  isStuckDraft,
  statusInfo,
} from "../../utils/statusLabels";

function ElectionCard({ election, onDeleted }) {
  const { label: statusLabel, badge: currentStatusStyle } = statusInfo(
    ELECTION_STATUS,
    election.status,
  );
  const stuckDraft = isStuckDraft(election);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await api.delete(`/elections/${election._id}`);
      toast.success("Draft election deleted.");
      onDeleted?.(election._id);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete election.");
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <article className="rounded-2xl border border-[#d8d0c0] bg-[#fffdf7] p-5 shadow-[0_2px_8px_rgba(6,40,77,0.06)]">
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

      {stuckDraft && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-[#e5b65c] bg-[#fff4d6] px-4 py-3 text-sm text-[#7a4f00]"
        >
          This draft&apos;s application start date has passed, so it will not
          start on its own. Edit the dates (and make sure it has at least one
          post) to schedule it, or delete it.
        </p>
      )}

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
              onClick={() => navigate(`/teacher/elections/${election._id}/edit`)}
              className="rounded-lg bg-[#b7791f] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
            >
              Edit
            </button>
          )}
        </div>

        {election.status === "draft" &&
          (confirmingDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">Delete this draft?</span>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, delete"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
                className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
            >
              Delete
            </button>
          ))}
      </div>
    </article>
  );
}

export default ElectionCard;
