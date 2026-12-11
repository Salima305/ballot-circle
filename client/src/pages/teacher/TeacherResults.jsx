import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FiPrinter } from "react-icons/fi";
import api from "../../api/api";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";
import ResultsNotice from "../../components/results/ResultsNotice";

function TeacherResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingPublish, setConfirmingPublish] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // The tab title is also the header the browser prints at the top of the page.
  useEffect(() => {
    if (!election?.title) return;
    const previousTitle = document.title;
    document.title = `${election.title} · Results`;
    return () => {
      document.title = previousTitle;
    };
  }, [election?.title]);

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

  return (
    <div className="flex min-h-screen bg-[#f7f3e8] print:bg-white">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6 print:p-0">
        <div className="mx-auto max-w-3xl">
          <div className="mb-5 flex items-center justify-between gap-3 print:hidden">
            <button
              type="button"
              onClick={() => navigate(`/teacher/elections/${id}`)}
              className="text-sm font-semibold text-[#06284d] hover:underline"
            >
              ← Back to election
            </button>

            {!loading && !error && (
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-2 rounded-lg border border-[#d8cdb6] bg-white px-4 py-2 text-sm font-semibold text-[#06284d] hover:bg-[#fffaf0]"
              >
                <FiPrinter aria-hidden="true" />
                Print
              </button>
            )}
          </div>

          {loading && (
            <p className="text-sm text-gray-600">Loading results...</p>
          )}

          {!loading && error && (
            <div
              role="alert"
              className="rounded-xl border border-[#e6dccb] bg-[#fffaf0] p-5 text-sm text-[#5f6672]"
            >
              {error}
            </div>
          )}

          {!loading && !error && election && (
            <>
              <div className="mb-5 rounded-2xl border border-[#ddd5c7] bg-[#fffdf8] p-5 print:hidden">
                {election.resultsPublishedAt ? (
                  <p className="text-sm font-semibold text-green-800">
                    Published to students on{" "}
                    {new Date(election.resultsPublishedAt).toLocaleString()}
                  </p>
                ) : results.ballotsCast === 0 ? (
                  <p className="text-sm text-gray-700">
                    No ballots were cast in this election, so there are no
                    results to publish.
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

              <ResultsNotice
                election={election}
                posts={results.posts}
                showCounts
                ballotsCast={results.ballotsCast}
                eligibleVoters={results.eligibleVoters}
              />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default TeacherResults;
