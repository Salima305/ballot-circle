import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/api";
import StudentSidebar from "../../components/student/StudentSidebar";
import { SUPPORTER_STATUS, statusInfo } from "../../utils/statusLabels";

function StudentSupportRequests() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvitations = async () => {
      try {
        const response = await api.get("/supporters/invitations");

        console.log("Supporter invitations:", response.data.data);

        setInvitations(response.data.data);
      } catch (error) {
        console.error(
          "Failed to fetch supporter invitations:",
          error.response?.data || error,
        );

        toast.error(
          error.response?.data?.message || "Failed to load support requests.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInvitations();
  }, []);

  const handleInvitationResponse = async (invitationId, status) => {
    try {
      await api.put(`/supporters/invitations/${invitationId}`, {
        status,
      });

      if (status === "ACCEPTED") {
        toast.success("Support request accepted.");
      } else {
        toast.success("Support request declined.");
      }

      setInvitations((currentInvitations) =>
        currentInvitations.filter(
          (invitation) => invitation._id !== invitationId,
        ),
      );
    } catch (error) {
      console.error(
        "Failed to respond to invitation:",
        error.response?.data || error,
      );

      toast.error(
        error.response?.data?.message || "Failed to update support request.",
      );
    }
  };

  if (loading) {
    return <div className="p-6">Loading support requests...</div>;
  }
  const pendingInvitations = invitations.filter(
    (invitation) => invitation.status === "Pending",
  );
  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f3e8]">
      <StudentSidebar />

      <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-6">
        <div className="mx-auto max-w-5xl">
          <div className="mt-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
              Support Requests
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#06284d]">
              Supporter Invitations
            </h1>

            <p className="mt-2 text-gray-600">
              Review requests from students who have invited you to support
              their candidacy.
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {pendingInvitations.length === 0 ? (
              <div className="rounded-2xl border border-[#ddd5c7] bg-white p-6 text-center shadow-sm">
                <p className="font-semibold text-[#06284d]">
                  No pending support requests
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  You don't have any support requests waiting for your response.
                </p>
              </div>
            ) : (
              pendingInvitations.map((invitation) => (
                <div
                  key={invitation._id}
                  className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm"
                >
                  <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
                    Support Request
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                    {invitation.candidateId?.studentId?.name || "Student"}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Roll No: {invitation.candidateId?.studentId?.rollNo || "-"}
                  </p>

                  <p className="mt-4 text-sm text-gray-600">
                    You have been invited to support this candidate for{" "}
                    <span className="font-semibold text-[#06284d]">
                      {invitation.candidateId?.categoryId?.name ||
                        "Election Post"}
                    </span>
                    .
                  </p>
                  <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                    Status:
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusInfo(SUPPORTER_STATUS, invitation.status).badge
                      }`}
                    >
                      {statusInfo(SUPPORTER_STATUS, invitation.status).label}
                    </span>
                  </p>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() =>
                        handleInvitationResponse(invitation._id, "ACCEPTED")
                      }
                      className="rounded-lg bg-[#06284d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a3a6b]"
                    >
                      Accept
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleInvitationResponse(invitation._id, "REJECTED")
                      }
                      className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default StudentSupportRequests;
