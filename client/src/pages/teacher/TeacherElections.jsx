import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";
import ElectionCard from "../../components/teacher/ElectionCard";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 6;

function TeacherElections() {
  const [elections, setElections] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [reloadKey, setReloadKey] = useState(0);
  const navigate = useNavigate();

  // A new search or filter always starts again from page 1.
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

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
      }
    };

    // Wait until typing stops before asking the server.
    const timer = setTimeout(fetchElections, 400);
    return () => clearTimeout(timer);
  }, [search, statusFilter, page, reloadKey]);

  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#e79a16]">
              Election Management
            </p>

            <h1 className="mt-1 text-3xl font-bold text-[#06284d]">
              Elections
            </h1>

            <p className="mt-1 text-sm text-[#6b7280]">
              Create and manage classroom elections.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/teacher/elections/create")}
            className="rounded-lg bg-[#f59e0b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#d97706]"
          >
            + Create Election
          </button>
        </div>
        <section className="rounded-2xl mt-6 border border-[#d8d0c0] bg-[#fffdf7] p-4 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#06284d]">
                All Elections
              </h2>

              <p className="mt-1 text-xs text-[#7c766b]">
                Search and filter your classroom elections.
              </p>
            </div>

            <div className="w-full lg:w-80">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search elections..."
                className="rounded-lg w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-[#e5dfd2] pt-4">
            {[
              { label: "All", value: "all" },
              { label: "Draft", value: "draft" },
              { label: "Applications Open", value: "application_open" },
              { label: "Review", value: "review" },
              { label: "Voting Open", value: "voting_open" },
              { label: "Closed", value: "closed" },
            ].map((item) => {
              const isActive = statusFilter === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStatusFilter(item.value)}
                  className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                    isActive
                      ? "border-[#06284d] bg-[#06284d] text-white"
                      : "border-[#d3ccbd] bg-[#fffdf7] text-[#5f5a51] hover:border-[#06284d]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>
        <section className="mt-5">
          {elections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cfc7b6] bg-[#fffdf7] p-10 text-center">
              <h3 className="font-semibold text-[#06284d]">
                No elections found
              </h3>

              <p className="mt-1 text-sm text-[#6b7280]">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {elections.map((election) => (
                <ElectionCard
                  key={election._id}
                  election={election}
                  onDeleted={() => setReloadKey((key) => key + 1)}
                />
              ))}
            </div>
          )}

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            itemLabel="elections"
          />
        </section>
      </main>
    </div>
  );
}

export default TeacherElections;
