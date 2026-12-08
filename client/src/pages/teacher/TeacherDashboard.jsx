import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import api from "../../api/api";
import { useNavigate } from "react-router-dom";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";

import RecentElectionCard from "../../components/teacher/RecentElectionCard";

function TeacherDashboard() {
  const user = useSelector((state) => state.auth.user);
  const [elections, setElections] = useState([]);
  const navigate = useNavigate();
  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await api.get("/elections");
        setElections(response.data.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchElections();
  }, []);

  const totalElections = elections.length;

  const draftElections = elections.filter(
    (election) => election.status === "draft",
  ).length;

  const activeElections = elections.filter(
    (election) =>
      election.status === "application_open" ||
      election.status === "voting_open",
  ).length;

  const applicationsOpen = elections.filter(
    (election) => election.status === "application_open",
  ).length;
  const recentElections = elections.slice(0, 3);
  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
                Teacher Portal
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#06284d]">
                Teacher Dashboard
              </h1>

              <p className="mt-2 text-gray-600">
                Manage your classroom elections and stay updated.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/teacher/elections/create")}
              className="rounded-lg bg-[#06284d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
            >
              + Create Election
            </button>
          </div>

          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#e5dccb]">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#06284d] text-lg font-bold text-white">
                {user?.name?.charAt(0).toUpperCase() || "T"}
              </div>

              <div>
                <p className="text-lg font-bold text-[#06284d]">
                  {user?.name || "Teacher"}
                </p>
                <p className="text-sm text-gray-500">Teacher</p>
              </div>
            </div>
          </section>

          <section className="mt-6 rounded-2xl bg-[#06284d] p-6 text-white shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#d9c79f]">
              Election Portal
            </p>

            <h2 className="mt-2 text-2xl font-bold">Welcome to BallotCircle</h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
              Create elections, manage students, and review nominees from one
              place.
            </p>
          </section>

          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#e5dccb]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Total Elections
              </p>
              <p className="mt-2 text-3xl font-bold text-[#06284d]">
                {totalElections}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                All created elections
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#e5dccb]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Active Elections
              </p>
              <p className="mt-2 text-3xl font-bold text-[#16805c]">
                {activeElections}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Application or voting stage
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#e5dccb]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Applications Open
              </p>
              <p className="mt-2 text-3xl font-bold text-[#2563eb]">
                {applicationsOpen}
              </p>
              <p className="mt-1 text-xs text-gray-500">Accepting candidates</p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#e5dccb]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Draft Elections
              </p>
              <p className="mt-2 text-3xl font-bold text-[#d97706]">
                {draftElections}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Elections being prepared
              </p>
            </div>
          </section>

          <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#e5dccb]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                  Elections
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#06284d]">
                  Recent Elections
                </h2>
              </div>

              <button
                type="button"
                onClick={() => navigate("/teacher/elections")}
                className="text-sm font-bold text-[#06284d] hover:underline"
              >
                View All
              </button>
            </div>

            {recentElections.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-[#d8cdbb] bg-[#fcfaf5] p-6 text-center">
                <p className="font-semibold text-[#06284d]">
                  No elections created yet
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Create your first classroom election to get started.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {recentElections.map((election) => (
                  <RecentElectionCard key={election._id} election={election} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default TeacherDashboard;
