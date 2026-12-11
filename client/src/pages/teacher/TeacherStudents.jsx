import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";

// How many students to show per page.
const PAGE_SIZE = 10;

function TeacherStudents() {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  // Wait until the teacher stops typing for 300 ms before searching,
  // so the server isn't asked once per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        const response = await api.get("/students", {
          params: {
            page,
            limit: PAGE_SIZE,
            search: debouncedSearch,
            status: statusFilter,
          },
        });
        setStudents(response.data.data.students);
        setPagination(response.data.data.pagination);
      } catch {
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [page, debouncedSearch, statusFilter]);

  const isFiltering = debouncedSearch !== "" || statusFilter !== "all";
  const firstShown = (pagination.page - 1) * pagination.limit + 1;
  const lastShown = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );
  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-[#f59e0b]">
                Student Management
              </p>

              <h1 className="mt-1 text-3xl font-bold text-[#06284d]">
                Students
              </h1>

              <p className="mt-1 text-sm text-[#6b7280]">
                Manage students and account invitations.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/teacher/students/create")}
              className="bg-[#f59e0b] px-5 py-3 font-bold text-white hover:bg-[#d97706]"
            >
              + Add Student
            </button>
          </div>
          <div className="mt-6 border border-[#d9d3c5] bg-[#fffdf8] p-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or roll no..."
              className="w-full border border-[#d9d3c5] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d] lg:w-80"
            />

            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#e2ddd2] pt-4">
              {[
                { label: "All", value: "all" },
                { label: "Invited", value: "invited" },
                { label: "Active", value: "active" },
                { label: "Suspended", value: "suspended" },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(item.value);
                    setPage(1);
                  }}
                  className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                    statusFilter === item.value
                      ? "border-[#06284d] bg-[#06284d] text-white"
                      : "border-[#d3ccbd] bg-[#fffdf7] text-[#5f5a51] hover:border-[#06284d]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <section className="mt-6">
            <div className="border border-[#d9d3c5] bg-[#fffdf8]">
              {loading ? (
                <div className="p-6 text-center text-sm text-[#6b7280]">
                  Loading students...
                </div>
              ) : students.length === 0 && !isFiltering ? (
                <div className="p-6 text-center">
                  <p className="font-semibold text-[#374151]">
                    No students added yet.
                  </p>

                  <p className="mt-1 text-sm text-[#6b7280]">
                    Add a student to send an account invitation.
                  </p>
                </div>
              ) : students.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="font-semibold text-[#374151]">
                    No students match your search.
                  </p>
                  <p className="mt-1 text-sm text-[#6b7280]">
                    Try a different name or status.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full table-fixed text-left">
                    <thead className="border-b border-[#d9d3c5] bg-[#f7f3e8]">
                      <tr>
                        <th className="w-[25%] px-5 py-4 text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                          Name
                        </th>

                        <th className="w-[30%] px-5 py-4 text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                          Email
                        </th>

                        <th className="w-[15%] px-5 py-4 text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                          ACTION
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {students.map((student) => (
                        <tr
                          key={student._id}
                          className="border-b border-[#e2ddd2] last:border-b-0"
                        >
                          <td className="px-5 py-4 font-semibold text-[#06284d]">
                            {student.name}
                          </td>

                          <td className="px-5 py-4 text-sm text-[#6b7280]">
                            {student.email}
                          </td>

                          <td className="px-5 py-4">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/teacher/students/${student._id}`)
                              }
                              className="border border-[#06284d] px-4 py-2 text-sm font-bold text-[#06284d] transition hover:bg-[#06284d] hover:text-white"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {!loading && pagination.total > 0 && (
              <nav
                aria-label="Students pages"
                className="mt-4 flex flex-wrap items-center justify-between gap-3"
              >
                <p className="text-sm text-[#6b7280]">
                  Showing {firstShown}–{lastShown} of {pagination.total} students
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => current - 1)}
                    disabled={pagination.page <= 1}
                    className="border border-[#d9d3c5] bg-[#fffdf8] px-4 py-2 text-sm font-semibold text-[#06284d] hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="px-2 text-sm text-[#374151]">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((current) => current + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                    className="border border-[#d9d3c5] bg-[#fffdf8] px-4 py-2 text-sm font-semibold text-[#06284d] hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </nav>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
export default TeacherStudents;
