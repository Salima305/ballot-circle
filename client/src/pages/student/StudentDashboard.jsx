import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import StudentSidebar from "../../components/student/StudentSidebar";

const statusLabels = {
  draft: "Draft",
  application_open: "Application Open",
  review: "Under Review",
  voting_open: "Voting Open",
  closed: "Closed",
  cancelled: "Cancelled",
};

const candidacyLabels = {
  draft: "Draft",
  collecting_supporters: "Collecting Supporters",
  ready_for_review: "Ready for Review",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

function StudentDashboard() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [elections, setElections] = useState([]);
  const [electionsLoading, setElectionsLoading] = useState(false);
  const [candidacy, setCandidacy] = useState(null);
  const [invitations, setInvitations] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/students/profile");
        setStudent(response.data.data);
      } catch (error) {
        console.error("Failed to fetch student profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);
  useEffect(() => {
    const fetchElections = async () => {
      try {
        setElectionsLoading(true);
        const response = await api.get("/elections");
        setElections(response.data.data);
      } catch (error) {
        console.error("Failed to fetch elections:", error);
        setElections([]);
      } finally {
        setElectionsLoading(false);
      }
    };
    fetchElections();
  }, []);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const [candidacyRes, invitationsRes] = await Promise.all([
          api.get("/candidates/me"),
          api.get("/supporters/invitations"),
        ]);
        setCandidacy(candidacyRes.data.data);
        setInvitations(invitationsRes.data.data);
      } catch (error) {
        console.error("Failed to fetch activity:", error);
      }
    };
    fetchActivity();
  }, []);

  const pendingCount = invitations.filter(
    (invitation) => invitation.status === "Pending",
  ).length;

  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f3e8]">
      <StudentSidebar />

      <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
              Student Portal
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#06284d]">
              Student Dashboard
            </h1>

            <p className="mt-2 text-gray-600">
              Manage your election activities and stay updated.
            </p>
          </div>

          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#e5dccb]">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#06284d] text-lg font-bold text-white">
                  {student?.name?.charAt(0).toUpperCase() || "S"}
                </div>

                <div>
                  <p className="text-lg font-bold text-[#06284d]">
                    {loading ? "Loading..." : student?.name || "Student"}
                  </p>

                  <p className="text-sm text-gray-500">
                    Roll Number: {student?.rollNo || "—"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="rounded-xl bg-[#f7f3e8] px-5 py-3">
                  <p className="text-xs font-semibold uppercase text-[#8b6f47]">
                    Attendance
                  </p>
                  <p className="mt-1 text-lg font-bold text-[#06284d]">
                    {loading ? "..." : `${student?.attendancePercentage ?? 0}%`}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 rounded-2xl bg-[#06284d] p-6 text-white shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#d9c79f]">
              Election Portal
            </p>

            <h2 className="mt-2 text-2xl font-bold">Welcome to BallotCircle</h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
              Your available elections, candidacy activity, and supporter
              requests will appear here.
            </p>
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#e5dccb]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Elections
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#06284d]">
                Available Elections
              </h2>

              <div className="mt-5 space-y-4">
                {electionsLoading ? (
                  <div className="rounded-xl border border-[#e5dccb] bg-[#fcfaf5] p-6">
                    <p className="text-sm text-gray-500">
                      Loading elections...
                    </p>
                  </div>
                ) : elections.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#d8cdbb] bg-[#fcfaf5] p-6 text-center">
                    <p className="font-semibold text-[#06284d]">
                      No elections available yet
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Elections available to you will appear here.
                    </p>
                  </div>
                ) : (
                  elections.slice(0, 3).map((election) => (
                    <div
                      key={election._id}
                      className="rounded-xl border border-[#e5dccb] bg-[#fcfaf5] p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-[#06284d]">
                            {election.title}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            Academic Year: {election.academicYear || "—"}
                          </p>

                          <span className="mt-3 inline-block rounded-full bg-[#fff4c2] px-3 py-1 text-xs font-semibold text-[#8a6500]">
                            {statusLabels[election.status] || election.status}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/student/elections/${election._id}`)
                          }
                          className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                        >
                          View Election
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {elections.length > 3 && (
                <button
                  type="button"
                  onClick={() => navigate("/student/elections")}
                  className="mt-4 text-sm font-bold text-[#06284d] hover:underline"
                >
                  View all elections
                </button>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#e5dccb]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                    Candidate Activity
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#06284d]">
                    My Candidacy
                  </h2>
                </div>

                <span className="rounded-full bg-[#f1eee6] px-3 py-1 text-xs font-semibold text-gray-600">
                  {candidacy
                    ? candidacyLabels[candidacy.status] || candidacy.status
                    : "No active candidacy"}
                </span>
              </div>

              {candidacy ? (
                <div className="mt-5 rounded-xl border border-[#e5dccb] bg-[#fcfaf5] p-5">
                  <p className="text-sm text-gray-600">
                    Supporters accepted:{" "}
                    <span className="font-semibold text-[#06284d]">
                      {candidacy.acceptedSupporters} /{" "}
                      {candidacy.requiredSupporters}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/student/candidacy")}
                    className="mt-4 rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                  >
                    View My Candidacy
                  </button>
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-[#d8cdbb] bg-[#fcfaf5] p-6 text-center">
                  <p className="font-semibold text-[#06284d]">
                    No candidacy activity
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Your selected election post and supporter progress will
                    appear here.
                  </p>
                </div>
              )}
            </section>

            <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#e5dccb]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                    Support
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#06284d]">
                    Support Requests
                  </h2>
                </div>

                <span className="rounded-full bg-[#fff4c2] px-3 py-1 text-xs font-semibold text-[#8a6500]">
                  {pendingCount} Pending
                </span>
              </div>

              {pendingCount > 0 ? (
                <div className="mt-5 rounded-xl border border-[#e5dccb] bg-[#fcfaf5] p-5">
                  <p className="text-sm text-gray-600">
                    You have{" "}
                    <span className="font-semibold text-[#06284d]">
                      {pendingCount}
                    </span>{" "}
                    support {pendingCount === 1 ? "request" : "requests"}{" "}
                    waiting for your response.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/student/support-requests")}
                    className="mt-4 rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                  >
                    Review Requests
                  </button>
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-[#d8cdbb] bg-[#fcfaf5] p-6 text-center">
                  <p className="font-semibold text-[#06284d]">
                    No support requests
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Requests from other students will appear here.
                  </p>
                </div>
              )}
            </section>

            {/* <section className="rounded-2xl bg-[#fff4dc] p-6 shadow-sm ring-1 ring-[#ead9b7]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Election Notice
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#06284d]">
                Important Information
              </h2>

              <p className="mt-4 text-sm leading-6 text-gray-700">
                Election announcements and important updates will appear here.
              </p>
            </section> */}
          </div>
        </div>
      </main>
    </div>
  );
}

export default StudentDashboard;
