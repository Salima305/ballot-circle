import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import StudentSidebar from "../../components/student/StudentSidebar";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 5;
import { ELECTION_STATUS, statusInfo } from "../../utils/statusLabels";

function StudentElections() {
  const navigate = useNavigate();

  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [appliedElectionId, setAppliedElectionId] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  // A new search or filter always starts again from page 1.
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  // A student can hold one candidacy per election. Load their latest one so
  // the "Apply" button is hidden for the election they already applied to.
  useEffect(() => {
    const fetchMyCandidacy = async () => {
      try {
        const response = await api.get("/candidates/me");
        setAppliedElectionId(response.data.data?.electionId ?? null);
      } catch {
        setAppliedElectionId(null);
      }
    };

    fetchMyCandidacy();
  }, []);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await api.get("/elections", {
          params: {
            search: search.trim(),
            ...(statusFilter !== "all" && { status: statusFilter }),
            page,
            limit: PAGE_SIZE,
          },
        });
        setElections(response.data.data.elections);
        setPagination(response.data.data.pagination);
      } catch {
        setElections([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchElections, 400);
    return () => clearTimeout(timer);
  }, [search, statusFilter, page]);

  if (loading) {
    return (
      <div className="flex h-screen bg-[#f7f3e8]">
        <StudentSidebar />

        <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-6">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm text-[#6b7280]">Loading elections...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f3e8]">
      <StudentSidebar />

      <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-6">
        <div className="mx-auto max-w-5xl">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
              Student Portal
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#06284d]">
              Elections
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#6b7280]">
              View the elections available to you and open an election to see
              its posts and details.
            </p>
          </div>
          <div className="mt-6 rounded-2xl border border-[#ddd5c7] bg-white p-4 shadow-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search elections..."
              className="w-full rounded-lg border border-[#d8cdbb] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d] lg:w-80"
            />

            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#ebe5da] pt-4">
              {[
                { label: "All", value: "all" },
                { label: "Applications Open", value: "application_open" },
                { label: "Under Review", value: "review" },
                { label: "Voting Open", value: "voting_open" },
                { label: "Closed", value: "closed" },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStatusFilter(item.value)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    statusFilter === item.value
                      ? "border-[#06284d] bg-[#06284d] text-white"
                      : "border-[#d8cdbb] bg-white text-[#5f5a51] hover:border-[#06284d]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          {elections.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#ddd5c7] bg-white p-6 text-center shadow-sm">
              <h2 className="text-lg font-bold text-[#06284d]">
                No elections found
              </h2>
              <p className="mt-2 text-sm text-[#6b7280]">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-5">
              {elections.map((election) => (
                <div
                  key={election.electionId || election._id}
                  className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                        Election
                      </p>

                      <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                        {election.title}
                      </h2>

                      <p className="mt-2 text-sm text-[#6b7280]">
                        {election.description || "No description provided."}
                      </p>
                    </div>

                    <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
                      {election.status === "application_open" &&
                        String(appliedElectionId) !==
                          String(election.electionId || election._id) && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/student/elections/${
                                  election.electionId || election._id
                                }`,
                              )
                            }
                            className="rounded-lg bg-[#f59e0b] px-5 py-2.5 text-sm font-semibold text-[#06284d] transition hover:bg-amber-400"
                          >
                            Apply for candidacy
                          </button>
                        )}

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/student/elections/${
                              election.electionId || election._id
                            }`,
                          )
                        }
                        className="rounded-lg bg-[#06284d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                      >
                        View Election
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-[#ebe5da] pt-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#8b6f47]">
                        Status
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#06284d]">
                        {statusInfo(ELECTION_STATUS, election.status).label}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#8b6f47]">
                        Application Period
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#06284d]">
                        {new Date(
                          election.candidateApplicationStart,
                        ).toLocaleDateString()}{" "}
                        –{" "}
                        {new Date(
                          election.candidateApplicationEnd,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            itemLabel="elections"
          />
        </div>
      </main>
    </div>
  );
}

export default StudentElections;
