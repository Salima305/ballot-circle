import { useEffect, useState } from "react";
import api from "../../api/api";

function StudentVoting() {
  const [activeElections, setActiveElections] = useState([]);
  const [selectedElectionId, setSelectedElectionId] = useState("");
  const [categories, setCategories] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [myVotes, setMyVotes] = useState([]);
  const [selections, setSelections] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [voteSubmitted, setVoteSubmitted] = useState(false);
  const [hasCompletedVoting, setHasCompletedVoting] = useState(false);

  const fetchActiveElections = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/elections/active");

      setActiveElections(response.data.data);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to load active elections.",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchActiveElections();
  }, []);
  const fetchCategories = async (electionId) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/elections/${electionId}/categories`);
      console.log("Selected election ID:", electionId);
      console.log("Categories response:", response.data);
      setCategories(response.data.data);
      return response.data.data;
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to load election categories.",
      );
    } finally {
      setLoading(false);
    }
  };
  const fetchApprovedCandidates = async (electionId) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/elections/${electionId}/candidates/approved`,
      );
      console.log("APPROVED CANDIDATES:", response.data.data);
      setCandidates(response.data.data);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to load approved candidates.",
      );
    } finally {
      setLoading(false);
    }
  };
  const fetchMyVotingStatus = async (electionId, electionCategories) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/elections/${electionId}/votes/me`);
      console.log("MY VOTES:", response.data.data);
      setMyVotes(response.data.data.votes);
      setHasCompletedVoting(
        electionCategories.length > 0 &&
          electionCategories.every((category) =>
            response.data.data.votes.some(
              (vote) => vote.categoryId === category._id,
            ),
          ),
      );
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to load your voting status.",
      );
    } finally {
      setLoading(false);
    }
  };
  const submitVotes = async () => {
    try {
      setSubmitting(true);
      setError("");

      for (const categoryId of Object.keys(selections)) {
        await api.post(`/elections/${selectedElectionId}/votes`, {
          categoryId,
          candidateId: selections[categoryId],
        });
      }

      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.frequency.value = 800;
      gainNode.gain.value = 0.1;

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2);

      setVoteSubmitted(true);
      setIsReviewing(false);
      setSelections({});
    } catch (error) {
      setError(error.response?.data?.message || "Failed to submit your vote.");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#06284d]">Student Voting</h2>

        <p className="mt-1 text-sm text-[#6b7280]">
          Select an active election and cast your vote.
        </p>
      </div>
      {hasCompletedVoting ? (
        <div className="rounded-xl border border-[#ddd5c7] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#06284d] text-2xl text-white">
            ✓
          </div>

          <h2 className="mt-4 text-2xl font-bold text-[#06284d]">
            Vote Submitted Successfully
          </h2>

          <p className="mt-2 text-sm text-[#6b7280]">
            Your vote has been recorded successfully.
          </p>
        </div>
      ) : (
        <>
          <h3 className="mb-3 text-lg font-semibold text-[#06284d]">
            Active Elections
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeElections.map((election) => (
              <button
                key={election._id}
                type="button"
                onClick={async () => {
                  setSelectedElectionId(election._id);
                  setCategories([]);
                  setCandidates([]);
                  setSelections({});
                  setIsReviewing(false);
                  const electionCategories = await fetchCategories(
                    election._id,
                  );
                  fetchApprovedCandidates(election._id);
                  await fetchMyVotingStatus(election._id, electionCategories);
                }}
                className={`rounded-xl border p-5 text-left transition ${
                  selectedElectionId === election._id
                    ? "border-[#06284d] bg-[#06284d] text-white shadow-md"
                    : "border-[#ddd5c7] bg-white text-[#06284d] hover:border-[#06284d] hover:shadow-sm"
                }`}
              >
                <p className="text-base font-semibold">{election.title}</p>

                <p
                  className={`mt-1 text-xs ${
                    selectedElectionId === election._id
                      ? "text-white/80"
                      : "text-[#6b7280]"
                  }`}
                >
                  Voting is currently open
                </p>
              </button>
            ))}
          </div>
          {categories.length > 0 && (
            <div>
              <h3>Election Posts</h3>

              {categories.map((category) => (
                <div
                  key={category._id}
                  className="rounded-xl border border-[#ddd5c7] bg-white p-5 shadow-sm"
                >
                  <h4 className="text-lg font-semibold text-[#06284d]">
                    {category.name}
                  </h4>

                  <p className="mt-1 text-sm text-[#6b7280]">
                    {category.description}
                  </p>

                  {candidates
                    .filter(
                      (candidate) => candidate.categoryId === category._id,
                    )
                    .map((candidate) => (
                      <div
                        key={candidate.candidateId}
                        className="mt-4 rounded-lg border border-[#ddd5c7] bg-[#f7f3e8] p-4"
                      >
                        <h5 className="text-base font-semibold text-[#06284d]">
                          {candidate.name}
                        </h5>

                        <p className="mt-1 text-sm text-[#6b7280]">
                          {candidate.statement}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            setSelections((prev) => ({
                              ...prev,
                              [category._id]: candidate.candidateId,
                            }))
                          }
                          className={`mt-4 rounded-lg px-4 py-2 text-sm font-medium transition ${
                            selections[category._id] === candidate.candidateId
                              ? "bg-[#06284d] text-white"
                              : "border border-[#06284d] bg-white text-[#06284d] hover:bg-[#f7f3e8]"
                          }`}
                        >
                          {selections[category._id] === candidate.candidateId
                            ? "Selected"
                            : "Select"}
                        </button>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          )}
          {!isReviewing &&
            categories.length > 0 &&
            categories.every((category) => selections[category._id]) && (
              <button
                type="button"
                onClick={() => setIsReviewing(true)}
                className="mt-6 rounded-lg bg-[#06284d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3968]"
              >
                Review Vote
              </button>
            )}
          {isReviewing && (
            <div className="mt-6 rounded-xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-[#06284d]">
                Review Your Vote
              </h3>

              <p className="mt-1 text-sm text-[#6b7280]">
                Please check your selections before submitting.
              </p>

              {categories.map((category) => {
                const selectedCandidateId = selections[category._id];

                const selectedCandidate = candidates.find(
                  (candidate) => candidate.candidateId === selectedCandidateId,
                );

                return (
                  <div
                    key={category._id}
                    className="mt-4 rounded-lg border border-[#ddd5c7] bg-[#f7f3e8] p-4"
                  >
                    <h4 className="font-semibold text-[#06284d]">
                      {category.name}
                    </h4>

                    <p className="mt-1 text-sm text-[#6b7280]">
                      {selectedCandidate
                        ? selectedCandidate.name
                        : "No candidate selected"}
                    </p>
                  </div>
                );
              })}
              <button
                type="button"
                onClick={submitVotes}
                disabled={submitting}
                className="mt-6 rounded-lg bg-[#06284d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3968] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Confirm & Submit Vote"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default StudentVoting;
