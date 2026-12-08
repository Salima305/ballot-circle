import TeacherSidebar from "../../components/teacher/TeacherSidebar";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api/api";
import { toast } from "react-toastify";

function TeacherNominees() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedElection = searchParams.get("election") || "";
  const [elections, setElections] = useState([]);

  const [nominees, setNominees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [rejectNominee, setRejectNominee] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [supporters, setSupporters] = useState({});
  const [approveNominee, setApproveNominee] = useState(null);
  const [search, setSearch] = useState("");

  const reviewReadyNominees = nominees.filter(
    (nominee) => nominee.status === "ready_for_review",
  );
  const filteredNominees = reviewReadyNominees.filter((nominee) => {
    const term = search.trim().toLowerCase();
    return (
      !term ||
      nominee.studentId?.name?.toLowerCase().includes(term) ||
      nominee.studentId?.rollNo?.toLowerCase().includes(term) ||
      nominee.categoryId?.name?.toLowerCase().includes(term)
    );
  });
  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await api.get("/elections");
        console.log("ELECTIONS RESPONSE:", response.data);

        setElections(response.data.data);
      } catch (error) {
        console.error("Failed to fetch elections:", error);
      }
    };
    fetchElections();
  }, []);

  useEffect(() => {
    if (!selectedElection) {
      setNominees([]);
      return;
    }
    const fetchNominees = async () => {
      try {
        setLoading(true);
        const response = await api.get(
          `/elections/${selectedElection}/candidates`,
        );
        console.log("Nominees API response:", response.data.data);
        const nomineesData = response.data.data;

        setNominees(nomineesData);

        const supporterResults = await Promise.all(
          nomineesData.map(async (nominee) => {
            try {
              const supporterResponse = await api.get(
                `/candidates/${nominee._id}/supporters`,
              );

              return {
                candidateId: nominee._id,
                data: supporterResponse.data.data,
              };
            } catch (error) {
              console.error(
                `Failed to fetch supporters for nominee ${nominee._id}:`,
                error.response?.data || error,
              );

              return {
                candidateId: nominee._id,
                data: null,
              };
            }
          }),
        );

        const supporterMap = {};

        supporterResults.forEach(({ candidateId, data }) => {
          supporterMap[candidateId] = data;
        });

        setSupporters(supporterMap);
        console.log(
          "NOMINEE STATUS:",
          response.data.data.map((candidate) => candidate.status),
        );
      } catch (error) {
        console.error("Failed to fetch nominees:", error);
        setNominees([]);
      } finally {
        setLoading(false);
      }
    };
    fetchNominees();
  }, [selectedElection]);
  const handleApprove = async (candidateId) => {
    try {
      setActionLoading(candidateId);
      await api.put(`/candidates/${candidateId}/status`, {
        status: "APPROVED",
      });
      toast.success("Nominee approved successfully.");
      setNominees((previous) =>
        previous.filter((nominee) => nominee._id !== candidateId),
      );
    } catch (error) {
      console.error(
        "Failed to approve nominee:",
        error.response?.data || error,
      );
      toast.error(
        error.response?.data?.message || "Failed to approve nominee.",
      );
    } finally {
      setActionLoading(null);
    }
  };
  const handleReject = async () => {
    if (!rejectNominee) return;
    if (!rejectionReason.trim()) {
      return;
    }
    try {
      setActionLoading(rejectNominee._id);
      await api.put(`/candidates/${rejectNominee._id}/status`, {
        status: "REJECTED",
        reason: rejectionReason.trim(),
      });
      toast.success("Nominee rejected successfully.");
      setNominees((previous) =>
        previous.filter((nominee) => nominee._id !== rejectNominee._id),
      );
      setRejectNominee(null);
      setRejectionReason("");
    } catch (error) {
      console.error("Failed to reject nominee:", error);
      toast.error(error.response?.data?.message || "Failed to reject nominee.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="flex-1 p-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
            Election Management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#06284d]">Nominees</h1>

          <p className="mt-2 text-gray-600">
            Review candidate applications and approve eligible nominees for the
            election.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#06284d]">
            Select Election
          </label>

          <select
            value={selectedElection}
            onChange={(e) => {
              const electionId = e.target.value;
              setSearch("");

              if (electionId) {
                setSearchParams({ election: electionId });
              } else {
                setSearchParams({});
              }
            }}
            className="w-full rounded-lg border border-[#d8cdbb] bg-[#fffdf8] px-4 py-3 outline-none focus:border-[#06284d]"
          >
            <option value="">Choose an election</option>

            {elections.map((election) => (
              <option key={election._id} value={election._id}>
                {election.title}
              </option>
            ))}
          </select>
        </div>
        {!selectedElection && (
          <div className="mt-6 rounded-xl border border-[#e5dccb] bg-white p-6">
            <p className="font-medium text-[#06284d]">
              Select an election to continue.
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Choose an election above to view its candidate applications.
            </p>
          </div>
        )}
        {selectedElection && filteredNominees.length > 0 && (
          <div className="mt-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, roll no or post..."
              className="w-full rounded-lg border border-[#d8cdbb] bg-[#fffdf8] px-4 py-3 text-sm outline-none focus:border-[#06284d]"
            />
          </div>
        )}
        {loading && <p className="mt-6 text-gray-500">Loading nominees...</p>}

        {!loading && selectedElection && reviewReadyNominees.length === 0 && (
          <div className="mt-6 rounded-xl border border-[#e5dccb] bg-white p-8 text-center">
            <h2 className="text-lg font-semibold text-[#06284d]">
              No candidates are ready for review yet.
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-500">
              Candidates will appear here after they complete the required
              supporter process and submit their candidacy for teacher review.
            </p>
          </div>
        )}
        {!loading && selectedElection && reviewReadyNominees.length > 0 && (
          <div className="mt-6 space-y-4">
            {filteredNominees.map((nominee) => (
              <div
                key={nominee._id}
                className="overflow-hidden rounded-xl border border-[#ddd5c7] bg-white"
              >
                <div className="border-b border-[#eee8dc] px-6 py-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-[#06284d]">
                        {nominee.studentId?.name || "Student"}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        {nominee.studentId?.email || "No email available"}
                      </p>
                    </div>

                    <span className="w-fit shrink-0 rounded-full bg-[#fff4c2] px-3 py-1 text-xs font-semibold text-[#8a6500]">
                      Ready for Review
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-[#f7f3e8] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                        Roll No
                      </p>

                      <p className="mt-1 font-semibold text-[#06284d]">
                        {nominee.studentId?.rollNo || "-"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f7f3e8] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                        Attendance
                      </p>

                      <p className="mt-1 font-semibold text-[#06284d]">
                        {nominee.studentId?.attendancePercentage ?? 0}%
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#f7f3e8] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                        Supporters
                      </p>

                      <p className="mt-1 font-semibold text-[#06284d]">
                        {supporters[nominee._id]?.acceptedSupporters ?? 0} /{" "}
                        {supporters[nominee._id]?.requiredSupporters ?? 2}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">Accepted</p>
                    </div>
                  </div>
                </div>
                <div className="border-b border-[#e5ded2] px-6 py-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                    Election Post
                  </p>

                  <p className="mt-2 text-lg font-bold text-[#06284d]">
                    {nominee.categoryId?.name || "Election Post"}
                  </p>

                  {nominee.categoryId?.description && (
                    <p className="mt-1 text-sm leading-6 text-gray-600">
                      {nominee.categoryId.description}
                    </p>
                  )}
                </div>
                <div className="px-6 py-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#8b6f47]">
                    Candidate Statement
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-700">
                    {nominee.statement || "No statement provided."}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-[#eee8dc] bg-[#fcfaf5] px-6 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      setRejectNominee(nominee);
                      setRejectionReason("");
                    }}
                    disabled={actionLoading === nominee._id}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => setApproveNominee(nominee)}
                    disabled={actionLoading === nominee._id}
                    className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0b3a68] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading === nominee._id
                      ? "Processing..."
                      : "Approve"}
                  </button>
                </div>
              </div>
            ))}
            {!loading &&
              selectedElection &&
              reviewReadyNominees.length > 0 &&
              filteredNominees.length === 0 && (
                <div className="mt-6 rounded-xl border border-[#e5dccb] bg-white p-8 text-center">
                  <h2 className="text-lg font-semibold text-[#06284d]">
                    No nominees match your search.
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Try a different name, roll number or post.
                  </p>
                </div>
              )}
          </div>
        )}
        {rejectNominee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-md rounded-2xl bg-[#fffdf8] p-6 shadow-xl">
              <h2 className="text-xl font-bold text-[#06284d]">
                Reject Nominee
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                Please provide a reason for rejecting{" "}
                <span className="font-semibold text-[#06284d]">
                  {rejectNominee.studentId?.name || "this nominee"}
                </span>
                .
              </p>

              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
                placeholder="Enter rejection reason..."
                className="mt-4 w-full resize-none rounded-lg border border-[#d8cdbb] bg-white px-4 py-3 text-sm outline-none focus:border-[#06284d]"
              />

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setRejectNominee(null);
                    setRejectionReason("");
                  }}
                  className="rounded-lg border border-[#d8cdbb] bg-white px-4 py-2 text-sm font-semibold text-[#06284d] transition hover:bg-[#f5f0e5]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleReject}
                  disabled={
                    !rejectionReason.trim() ||
                    actionLoading === rejectNominee._id
                  }
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading === rejectNominee._id
                    ? "Rejecting..."
                    : "Reject Nominee"}
                </button>
              </div>
            </div>
          </div>
        )}
        {approveNominee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-md rounded-2xl bg-[#fffdf8] p-6 shadow-xl">
              <h2 className="text-xl font-bold text-[#06284d]">
                Approve Nominee
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Are you sure you want to approve{" "}
                <span className="font-semibold text-[#06284d]">
                  {approveNominee.studentId?.name || "this nominee"}
                </span>
                ?
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                This nominee will become eligible to participate in the
                election.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setApproveNominee(null)}
                  className="rounded-lg border border-[#d8cdbb] bg-white px-4 py-2 text-sm font-semibold text-[#06284d] transition hover:bg-[#f5f0e5]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleApprove(approveNominee._id);
                    setApproveNominee(null);
                  }}
                  disabled={actionLoading === approveNominee._id}
                  className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {actionLoading === approveNominee._id
                    ? "Approving..."
                    : "Confirm Approval"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default TeacherNominees;
