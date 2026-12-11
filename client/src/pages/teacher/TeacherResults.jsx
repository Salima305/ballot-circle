import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";

function TeacherResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingPublish, setConfirmingPublish] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const handlePublish = async () => {
    try {
      setPublishing(true);
      const response = await api.patch(`/elections/${id}/results/publish`);
      setElection((current) => ({
        ...current,
        resultsPublishedAt: response.data.data.resultsPublishedAt,
      }));
      setConfirmingPublish(false);
      toast.success("Results published to students.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to publish results.");
    } finally {
      setPublishing(false);
    }
  };

  useEffect(() => {
    const fetchResults = async () => {
      try {
        // Both requests start together; we wait for both to finish.
        const [electionResponse, resultsResponse] = await Promise.all([
          api.get(`/elections/${id}`),
          api.get(`/elections/${id}/results`),
        ]);
        setElection(electionResponse.data.data);
        setResults(resultsResponse.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load results.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [id]);

  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6">
        <div className="mx-auto max-w-4xl">
          <button
            type="button"
            onClick={() => navigate(`/teacher/elections/${id}`)}
            className="mb-5 text-sm font-semibold text-[#06284d] hover:underline"
          >
            ← Back to election
          </button>

          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#e79a16]">
            Election Results
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#06284d]">
            {election?.title || "Results"}
          </h1>

          {!loading && !error && election && (
            <div className="mt-5 rounded-2xl border border-[#ddd5c7] bg-[#fffdf8] p-5">
              {election.resultsPublishedAt ? (
                <p className="text-sm font-semibold text-green-800">
                  Published to students on{" "}
                  {new Date(election.resultsPublishedAt).toLocaleString()}
                </p>
              ) : confirmingPublish ? (
                <div>
                  <p className="text-sm text-gray-700">
                    Students will see each post&apos;s winner (not the vote
                    counts), and a &quot;Results are out&quot; announcement
                    will be posted. This can&apos;t be undone.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handlePublish}
                      disabled={publishing}
                      className="rounded-lg bg-[#06284d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68] disabled:opacity-60"
                    >
                      {publishing ? "Publishing..." : "Yes, publish results"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingPublish(false)}
                      disabled={publishing}
                      className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-gray-700">
                    Only you can see these results until you publish them.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmingPublish(true)}
                    className="rounded-lg bg-[#f59e0b] px-5 py-2.5 text-sm font-semibold text-[#06284d] transition hover:bg-amber-400"
                  >
                    Publish results to students
                  </button>
                </div>
              )}
            </div>
          )}

          {loading && (
            <p className="mt-6 text-sm text-gray-600">Loading results...</p>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-[#e6dccb] bg-[#fffaf0] p-5 text-sm text-[#5f6672]"
            >
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="mt-6 space-y-5">
              {results.map((post) => {
                const totalVotes = post.candidates.reduce(
                  (sum, candidate) => sum + candidate.voteCount,
                  0,
                );

                return (
                  <section
                    key={post.categoryId}
                    className="rounded-2xl border border-[#ddd5c7] bg-[#fffdf8] p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-xl font-bold text-[#06284d]">
                        {post.categoryName}
                      </h2>
                      <p className="text-sm text-gray-600">
                        {totalVotes} {totalVotes === 1 ? "vote" : "votes"} cast
                      </p>
                    </div>

                    {post.candidates.length === 0 ? (
                      <p className="mt-3 text-sm text-gray-600">
                        No approved candidates for this post.
                      </p>
                    ) : (
                      <>
                        <p className="mt-2 text-sm font-semibold text-[#06284d]">
                          {post.winner
                            ? `Winner: ${post.winner.name}`
                            : post.isTie
                              ? "Result: tie"
                              : "No votes were cast"}
                        </p>

                        <ul className="mt-4 space-y-4">
                          {post.candidates.map((candidate) => {
                            const share =
                              totalVotes > 0
                                ? Math.round(
                                    (candidate.voteCount / totalVotes) * 100,
                                  )
                                : 0;
                            const isWinner =
                              post.winner?.candidateId ===
                              candidate.candidateId;

                            return (
                              <li key={candidate.candidateId}>
                                <div className="flex items-center justify-between gap-4 text-sm">
                                  <span className="font-semibold text-[#06284d]">
                                    {candidate.name}
                                    {isWinner && (
                                      <span className="ml-2 rounded-full bg-[#fff0c2] px-2 py-0.5 text-xs font-semibold text-[#8a5a00]">
                                        Winner
                                      </span>
                                    )}
                                  </span>
                                  <span className="shrink-0 text-gray-700">
                                    {candidate.voteCount}{" "}
                                    {candidate.voteCount === 1
                                      ? "vote"
                                      : "votes"}{" "}
                                    · {share}%
                                  </span>
                                </div>
                                <div
                                  className="mt-2 h-2 rounded-full bg-[#efe8da]"
                                  role="presentation"
                                >
                                  <div
                                    className={`h-2 rounded-full ${
                                      isWinner ? "bg-[#f59e0b]" : "bg-[#06284d]"
                                    }`}
                                    style={{ width: `${share}%` }}
                                  />
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default TeacherResults;
