import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { toast } from "react-toastify";
import api from "../../api/api";
import StudentSidebar from "../../components/student/StudentSidebar";
import { useNavigate } from "react-router-dom";

function StudentCandidacy() {
  const navigate = useNavigate();
  const [candidacy, setCandidacy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [election, setElection] = useState(null);
  const [category, setCategory] = useState(null);
  const [showSupporterModal, setShowSupporterModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [supporterInvitations, setSupporterInvitations] = useState([]);
  const [isWinner, setIsWinner] = useState(false);

  // After the teacher publishes results, check whether this candidate won.
  // The confetti plays only the first time, and never for people who have
  // asked their device to reduce motion.
  useEffect(() => {
    const checkIfWinner = async () => {
      try {
        const response = await api.get(
          `/elections/${candidacy.electionId}/results/published`,
        );
        const won = response.data.data.posts.some(
          (post) =>
            String(post.winnerCandidateId) === String(candidacy.candidateId),
        );
        setIsWinner(won);

        if (!won) return;

        const storageKey = `ballotcircle:celebrated:${candidacy.candidateId}`;
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        let alreadyCelebrated = false;
        try {
          alreadyCelebrated = localStorage.getItem(storageKey) === "yes";
          localStorage.setItem(storageKey, "yes");
        } catch {
          // Storage can be unavailable (e.g. strict privacy settings).
        }

        if (!alreadyCelebrated && !reduceMotion) {
          const colors = ["#06284d", "#f59e0b", "#f7f3e8"];
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 },
            colors,
          });
          setTimeout(
            () =>
              confetti({
                particleCount: 80,
                spread: 110,
                origin: { y: 0.5 },
                colors,
              }),
            400,
          );
        }
      } catch {
        // Results not published yet: nothing to celebrate.
        setIsWinner(false);
      }
    };

    if (candidacy?.status === "approved" && candidacy?.electionId) {
      checkIfWinner();
    }
  }, [candidacy]);

  // Every supporter invitation for this candidacy, with its status.
  // Re-runs whenever the candidacy is reloaded (after invite, submit, withdraw).
  useEffect(() => {
    const fetchSupporterInvitations = async () => {
      try {
        const response = await api.get(
          `/candidates/${candidacy.candidateId}/supporters`,
        );
        setSupporterInvitations(response.data.data?.supporters ?? []);
      } catch {
        setSupporterInvitations([]);
      }
    };

    if (candidacy?.candidateId) {
      fetchSupporterInvitations();
    }
  }, [candidacy]);

  useEffect(() => {
    const fetchMyCandidacy = async () => {
      try {
        const response = await api.get("/candidates/me");

        console.log("My candidacy:", response.data.data);

        setCandidacy(response.data.data);
      } catch (error) {
        console.error(
          "Failed to fetch my candidacy:",
          error.response?.data || error,
        );
        toast.error(
          error.response?.data?.message || "Failed to load your candidacy.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyCandidacy();
  }, []);
  useEffect(() => {
    const fetchElection = async () => {
      try {
        const response = await api.get(`/elections/${candidacy.electionId}`);

        setElection(response.data.data);
      } catch (error) {
        console.error(
          "Failed to fetch election:",
          error.response?.data || error,
        );
        toast.error(
          error.response?.data?.message || "Failed to load election details.",
        );
      }
    };

    if (candidacy?.electionId) {
      fetchElection();
    }
  }, [candidacy]);

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await api.get(
          `/elections/${candidacy.electionId}/categories`,
        );

        const categories = response.data.data;

        const selected = categories.find(
          (item) => item._id === candidacy.categoryId,
        );

        setCategory(selected);
      } catch (error) {
        console.error(
          "Failed to fetch category:",
          error.response?.data || error,
        );
        toast.error(
          error.response?.data?.message || "Failed to load election post.",
        );
      }
    };

    if (candidacy?.categoryId) {
      fetchCategory();
    }
  }, [candidacy]);

  const handleOpenSupporterModal = async () => {
    try {
      setShowSupporterModal(true);
      setStudentsLoading(true);

      const response = await api.get(
        `/students/supporters?candidateId=${candidacy.candidateId}`,
      );
      console.log("Supporter students:", response.data.data);
      setStudents(response.data.data);
    } catch (error) {
      console.error("Failed to fetch students:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to load students.");
    } finally {
      setStudentsLoading(false);
    }
  };

  const handleInviteSupporter = async (supporterStudentId) => {
    console.log("Selected supporter ID:", supporterStudentId);

    try {
      await api.post(`/candidates/${candidacy.candidateId}/supporters`, {
        supporterStudentId,
      });
      toast.success("Supporter invitation sent.");
      const response = await api.get(
        `/students/supporters?candidateId=${candidacy.candidateId}`,
      );

      setStudents(response.data.data);

      const candidacyResponse = await api.get("/candidates/me");
      setCandidacy(candidacyResponse.data.data);
    } catch (error) {
      console.error(
        "Failed to invite supporter:",
        error.response?.data || error,
      );
      toast.error(
        error.response?.data?.message || "Failed to send supporter invitation.",
      );
    }
  };

  const handleSubmitForReview = async () => {
    try {
      setSubmittingReview(true);

      await api.post(`/candidates/${candidacy.candidateId}/submit`);

      toast.success("Your candidacy has been submitted for teacher review.");

      const response = await api.get("/candidates/me");
      setCandidacy(response.data.data);
    } catch (error) {
      console.error(
        "Failed to submit candidacy:",
        error.response?.data || error,
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to submit candidacy for review.",
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleWithdrawCandidacy = async () => {
    try {
      setWithdrawing(true);

      await api.patch(`/candidates/${candidacy.candidateId}/withdraw`);

      toast.success("Your candidacy has been withdrawn.");
      setShowWithdrawModal(false);

      const response = await api.get("/candidates/me");
      setCandidacy(response.data.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to withdraw your candidacy.",
      );
    } finally {
      setWithdrawing(false);
    }
  };

  const filteredStudents = students.filter((student) => {
    const search = searchTerm.toLowerCase();

    return (
      student.name?.toLowerCase().includes(search) ||
      student.rollNo?.toLowerCase().includes(search) ||
      student.email?.toLowerCase().includes(search)
    );
  });

  if (loading) {
    return <div className="p-8">Loading candidacy...</div>;
  }

  if (!candidacy) {
    return (
      <div className="flex h-screen overflow-hidden bg-[#f7f3e8]">
        <StudentSidebar />

        <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-8">
          <div className="mx-auto flex min-h-full max-w-4xl items-center justify-center">
            <div className="w-full rounded-2xl border border-[#ddd5c7] bg-white p-8 text-center shadow-sm md:p-12">
              <h1 className="mt-3 text-2xl font-bold text-[#06284d] md:text-3xl">
                You haven't applied as a candidate yet
              </h1>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-gray-600 md:text-base">
                If you would like to stand for election, visit the Elections
                page and choose an available election post to submit your
                candidacy application.
              </p>

              <button
                type="button"
                onClick={() => navigate("/student/elections")}
                className="mt-7 rounded-lg bg-[#06284d] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0a3a6b]"
              >
                View Elections
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f3e8]">
      <StudentSidebar />

      <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="mt-8 space-y-6">
            {isWinner && (
              <div
                role="status"
                className="rounded-2xl border border-[#e7c46a] bg-[#fff7df] p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8a5a00]">
                  Results
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#06284d]">
                  Congratulations, you won!
                </h2>
                <p className="mt-2 text-sm text-gray-700">
                  You have been elected {category?.name || "to your post"}.
                </p>
              </div>
            )}
            <div className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
                Election
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#06284d]">
                {election?.title || "Election"}
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Academic Year
                  </p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {election?.academicYear || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Class
                  </p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {election?.className || "-"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
                Election Post
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#06284d]">
                {category?.name || "Post"}
              </h2>

              {category?.description && (
                <p className="mt-2 text-gray-600">{category.description}</p>
              )}
            </div>

            <div className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
                My Statement
              </p>

              <p className="mt-3 whitespace-pre-wrap text-gray-700">
                {candidacy.statement || "No statement provided."}
              </p>
            </div>

            <div className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
                    Candidacy Status
                  </p>

                  <p className="mt-2 text-xl font-bold text-[#06284d]">
                    {candidacy.status === "collecting_supporters"
                      ? "Collecting Supporters"
                      : candidacy.status === "ready_for_review"
                        ? "Ready for Review"
                        : candidacy.status === "approved"
                          ? "Approved"
                          : candidacy.status === "rejected"
                            ? "Rejected"
                            : candidacy.status === "withdrawn"
                              ? "Withdrawn"
                              : candidacy.status}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
                    Supporters
                  </p>

                  {candidacy.status === "withdrawn" ? (
                    <>
                      <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                        Candidacy withdrawn
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
                        Your candidacy has been withdrawn. Pending supporter
                        requests were cancelled.
                      </p>
                    </>
                  ) : candidacy.status === "ready_for_review" ? (
                    <>
                      <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                        Ready for teacher review
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
                        Your candidacy has been submitted and is waiting for the
                        teacher&apos;s review.
                      </p>
                    </>
                  ) : candidacy.status === "approved" ? (
                    <>
                      <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                        Approved by your teacher
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
                        Your candidacy is approved. You will appear on the
                        ballot when voting opens.
                      </p>
                    </>
                  ) : candidacy.status === "rejected" ? (
                    <>
                      <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                        Not approved
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
                        {candidacy.rejectionReason
                          ? `Reason: ${candidacy.rejectionReason}`
                          : "Your candidacy was not approved by the teacher."}
                      </p>
                    </>
                  ) : candidacy.acceptedSupporters >=
                    candidacy.requiredSupporters ? (
                    <>
                      <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                        Support complete
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
                        You have all the required supporters. You can now submit
                        your candidacy for teacher review.
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                        Build your support
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
                        You need{" "}
                        <span className="font-semibold text-[#06284d]">
                          {candidacy.requiredSupporters} supporters
                        </span>{" "}
                        to submit your candidacy for teacher review.
                      </p>
                    </>
                  )}
                </div>

                <div className="rounded-xl bg-[#f7f3e8] px-5 py-3">
                  <p className="text-xs font-semibold uppercase text-gray-500">
                    Accepted
                  </p>

                  <p className="mt-1 text-xl font-bold text-[#06284d]">
                    {candidacy.acceptedSupporters} /{" "}
                    {candidacy.requiredSupporters}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {candidacy.status === "collecting_supporters" &&
                  candidacy.acceptedSupporters <
                    candidacy.requiredSupporters && (
                    <button
                      type="button"
                      onClick={handleOpenSupporterModal}
                      className="rounded-lg bg-[#06284d] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0a3a6b]"
                    >
                      + Invite Supporter
                    </button>
                  )}
                {candidacy.acceptedSupporters >= candidacy.requiredSupporters &&
                  candidacy.status === "collecting_supporters" && (
                    <button
                      type="button"
                      onClick={handleSubmitForReview}
                      disabled={submittingReview}
                      className="rounded-lg bg-[#8b6f47] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#755b38] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submittingReview ? "Submitting..." : "Submit for Review"}
                    </button>
                  )}
                {candidacy.status === "collecting_supporters" && (
                  <button
                    type="button"
                    onClick={() => setShowWithdrawModal(true)}
                    disabled={withdrawing || submittingReview}
                    className="rounded-lg border border-red-300 px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Withdraw Candidacy
                  </button>
                )}
              </div>

              <div className="mt-6 border-t border-[#ebe5da] pt-5">
                <h3 className="text-sm font-semibold text-[#06284d]">
                  Supporter requests
                </h3>

                {supporterInvitations.length === 0 ? (
                  <p className="mt-2 text-sm text-gray-600">
                    You haven&apos;t invited any supporters yet.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#efe8da] rounded-xl border border-[#e6dccb]">
                    {supporterInvitations.map((invitation) => (
                      <li
                        key={invitation._id}
                        className="flex items-center justify-between gap-4 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#06284d]">
                            {invitation.supporterStudentId?.name ||
                              "Unknown student"}
                          </p>
                          {invitation.supporterStudentId?.rollNo && (
                            <p className="text-xs text-gray-500">
                              Roll No. {invitation.supporterStudentId.rollNo}
                            </p>
                          )}
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                            invitation.status === "Accepted"
                              ? "bg-green-50 text-green-800"
                              : invitation.status === "Declined"
                                ? "bg-red-50 text-red-700"
                                : invitation.status === "Pending"
                                  ? "bg-amber-50 text-amber-800"
                                  : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {invitation.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="withdraw-candidacy-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <p className="text-sm font-semibold uppercase tracking-wider text-red-700">
              Withdraw Candidacy
            </p>

            <h2
              id="withdraw-candidacy-title"
              className="mt-2 text-xl font-bold text-[#06284d]"
            >
              Are you sure?
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              Your candidacy will be withdrawn, and any pending supporter
              requests will be cancelled. You can’t undo this.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                disabled={withdrawing}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Keep Candidacy
              </button>

              <button
                type="button"
                onClick={handleWithdrawCandidacy}
                disabled={withdrawing}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {withdrawing ? "Withdrawing..." : "Withdraw"}
              </button>
            </div>
          </div>
        </div>
      )}
      {showSupporterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#ddd5c7] p-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
                  Supporters
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#06284d]">
                  Invite a Supporter
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowSupporterModal(false)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            <div className="border-b border-[#ddd5c7] p-6">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, roll number or email..."
                  className="w-full rounded-xl border border-[#ddd5c7] bg-[#faf9f6] px-4 py-3 text-sm text-[#06284d] outline-none transition placeholder:text-gray-400 focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                />
              </div>
            </div>

            <div className="max-h-[60vh] space-y-3 overflow-y-auto p-6">
              {studentsLoading ? (
                <p className="py-8 text-center text-gray-500">
                  Loading students...
                </p>
              ) : students.length === 0 ? (
                <p className="py-8 text-center text-gray-500">
                  No students available.
                </p>
              ) : filteredStudents.length === 0 ? (
                <p className="py-8 text-center text-gray-500">
                  No students found.
                </p>
              ) : (
                filteredStudents.map((student) => (
                  <div
                    key={student._id}
                    className="flex flex-col gap-4 rounded-xl border border-[#ddd5c7] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold text-[#06284d]">
                        {student.name}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Roll No: {student.rollNo}
                      </p>

                      <p className="text-sm text-gray-500">{student.email}</p>
                    </div>

                    {student.invitationStatus === "Pending" ? (
                      <button
                        type="button"
                        disabled
                        className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-500"
                      >
                        Invited
                      </button>
                    ) : student.invitationStatus === "Accepted" ? (
                      <button
                        type="button"
                        disabled
                        className="rounded-lg bg-green-100 px-4 py-2 text-sm font-semibold text-green-700"
                      >
                        Accepted
                      </button>
                    ) : student.invitationStatus === "Declined" ? (
                      <button
                        type="button"
                        onClick={() => handleInviteSupporter(student._id)}
                        className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0a3a6b]"
                      >
                        Invite Again
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleInviteSupporter(student._id)}
                        className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0a3a6b]"
                      >
                        Invite
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentCandidacy;
