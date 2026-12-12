import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";
import { toast } from "react-toastify";
import api from "../../api/api";
import { STUDENT_STATUS, statusInfo } from "../../utils/statusLabels";

function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resending, setResending] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusAction, setStatusAction] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    rollNo: "",
    attendancePercentage: "",
  });
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const response = await api.get(`/students/${id}`);

        setStudent(response.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Unable to load student.");
      } finally {
        setLoading(false);
      }
    };
    fetchStudent();
  }, [id]);

  const handleSaveStudent = async () => {
    const { name, email, rollNo, attendancePercentage } = editForm;

    if (!name.trim() || !email.trim() || !rollNo.trim()) {
      toast.error("All fields are required.");
      return;
    }

    const attendance = Number(attendancePercentage);
    if (
      attendancePercentage === "" ||
      Number.isNaN(attendance) ||
      attendance < 0 ||
      attendance > 100
    ) {
      toast.error("Attendance must be between 0 and 100.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(`/students/${id}`, {
        name: name.trim(),
        email: email.trim(),
        rollNo: rollNo.trim(),
        attendancePercentage: attendance,
      });

      setStudent(response.data.data);
      setIsEditing(false);

      toast.success(
        response.data.message || "Student details updated successfully.",
      );
    } catch (error) {
      console.error("UPDATE STUDENT ERROR:", error);
      console.error("SERVER RESPONSE:", error.response?.data);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to update student details.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResendInvitation = async () => {
    try {
      setResending(true);
      const response = await api.post(`/students/${id}/resend-invitation`);
      toast.success(response.data.message || "Invitation sent successfully.");
    } catch (error) {
      console.error("RESEND INVITATION ERROR:", error.response?.data);
      toast.error(
        error.response?.data?.message || "Unable to resend invitation.",
      );
    } finally {
      setResending(false);
    }
  };
  const handleStatusChange = async () => {
    if (!statusAction) return;

    try {
      setStatusUpdating(true);

      const endpoint =
        statusAction === "suspend"
          ? `/students/${id}/suspend`
          : `/students/${id}/reactivate`;

      const response = await api.patch(endpoint);

      setStudent(response.data.data);
      setEditForm({
        name: response.data.data.name || "",
        email: response.data.data.email || "",
        rollNo: response.data.data.rollNo || "",
        attendancePercentage: response.data.data.attendancePercentage ?? "",
      });
      toast.success(
        response.data.message ||
          (statusAction === "suspend"
            ? "Student suspended successfully."
            : "Student reactivated successfully."),
      );

      setStatusAction(null);
    } catch (error) {
      console.error("STATUS UPDATE ERROR:", error.response?.data);

      toast.error(
        error.response?.data?.message || "Unable to update student status.",
      );
    } finally {
      setStatusUpdating(false);
    }
  };
  // Only for students who never activated (the server checks this too).
  const handleDeleteStudent = async () => {
    try {
      setDeleting(true);
      await api.delete(`/students/${id}`);
      toast.success("Student deleted.");
      navigate("/teacher/students");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete student.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#f7f3e8]">
        <TeacherSidebar />

        <main className="min-w-0 flex-1 p-6">
          <div className="mx-auto max-w-4xl">
            <div className="rounded-2xl border border-[#d9d3c5] bg-[#fffdf8] p-6 text-center text-sm text-[#6b7280]">
              Loading student...
            </div>
          </div>
        </main>
      </div>
    );
  }
  if (!student) {
    return (
      <div className="flex min-h-screen bg-[#f7f3e8]">
        <TeacherSidebar />

        <main className="min-w-0 flex-1 p-6">
          <div className="mx-auto max-w-4xl">
            <div className="rounded-2xl border border-[#d9d3c5] bg-[#fffdf8] p-6 text-center">
              <p className="font-semibold text-[#374151]">Student not found.</p>

              <button
                type="button"
                onClick={() => navigate("/teacher/students")}
                className="mt-4 font-bold text-[#06284d] hover:underline"
              >
                Back to Students
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const { label: statusLabel, badge: statusClass } = statusInfo(
    STUDENT_STATUS,
    student.status.toLowerCase(),
  );
  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-[#f59e0b]">
                Student Management
              </p>

              <h1 className="mt-1 text-3xl font-bold text-[#06284d]">
                Student Details
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate("/teacher/students")}
              className="rounded-lg border border-[#d9d3c5] bg-white px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#f7f3e8]"
            >
              Back to Students
            </button>
          </div>

          <section className="rounded-2xl overflow-hidden mt-6 border border-[#d9d3c5] bg-[#fffdf8]">
            <div className="border-b border-[#d9d3c5] bg-[#f7f3e8] px-6 py-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-xl font-bold text-[#06284d]">
                  {student.name}
                </h2>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-bold uppercase ${statusClass}`}
                  >
                    {statusLabel}
                  </span>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditForm({
                          name: student.name || "",
                          email: student.email || "",
                          rollNo: student.rollNo || "",
                          attendancePercentage:
                            student.attendancePercentage ?? "",
                        });

                        setIsEditing(true);
                      }}
                      className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0a3b6d]"
                    >
                      Edit Student
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-6 p-6 md:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                  Full Name
                </p>

                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    className="rounded-lg mt-2 w-full border border-[#d9d3c5] bg-white px-3 py-2 font-semibold text-[#374151] outline-none focus:border-[#06284d]"
                    placeholder="Enter full name"
                  />
                ) : (
                  <p className="mt-1 font-semibold text-[#374151]">
                    {student.name}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                  Email
                </p>

                {isEditing ? (
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    className="rounded-lg mt-2 w-full border border-[#d9d3c5] bg-white px-3 py-2 font-semibold text-[#374151] outline-none focus:border-[#06284d]"
                    placeholder="Enter email address"
                  />
                ) : (
                  <p className="mt-1 break-all font-semibold text-[#374151]">
                    {student.email}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                  Roll Number
                </p>

                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.rollNo}
                    onChange={(e) =>
                      setEditForm({ ...editForm, rollNo: e.target.value })
                    }
                    className="rounded-lg mt-2 w-full border border-[#d9d3c5] bg-white px-3 py-2 font-semibold text-[#374151] outline-none focus:border-[#06284d]"
                    placeholder="Enter roll number"
                  />
                ) : (
                  <p className="mt-1 font-semibold text-[#374151]">
                    {student.rollNo}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                  Attendance
                </p>

                {isEditing ? (
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editForm.attendancePercentage}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        attendancePercentage: e.target.value,
                      })
                    }
                    className="rounded-lg mt-2 w-full border border-[#d9d3c5] bg-white px-3 py-2 font-semibold text-[#374151] outline-none focus:border-[#06284d]"
                    placeholder="0 to 100"
                  />
                ) : (
                  <p className="mt-1 font-semibold text-[#374151]">
                    {student.attendancePercentage}%
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-[#d9d3c5] px-6 py-5">
              <div className="flex flex-wrap gap-3">
                {student.status.toLowerCase() === "invited" && (
                  <button
                    type="button"
                    onClick={handleResendInvitation}
                    disabled={resending}
                    className="rounded-lg bg-[#f59e0b] px-5 py-3 font-bold text-white hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resending ? "Sending..." : "Resend Invitation"}
                  </button>
                )}

                {student.status.toLowerCase() === "invited" && (
                  <button
                    type="button"
                    onClick={() => setShowDelete(true)}
                    className="rounded-lg border border-red-600 px-5 py-3 font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                  >
                    Delete Student
                  </button>
                )}

                {student.status.toLowerCase() === "active" && (
                  <button
                    type="button"
                    onClick={() => setStatusAction("suspend")}
                    disabled={statusUpdating}
                    className="rounded-lg border border-red-600 px-5 py-3 font-bold text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {statusUpdating ? "Suspending..." : "Suspend Student"}
                  </button>
                )}

                {student.status.toLowerCase() === "suspended" && (
                  <button
                    type="button"
                    onClick={() => setStatusAction("reactivate")}
                    disabled={statusUpdating}
                    className="rounded-lg border border-green-600 px-5 py-3 font-bold text-green-600 transition hover:bg-green-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {statusUpdating ? "Reactivating..." : "Reactivate Student"}
                  </button>
                )}
              </div>
            </div>
            {isEditing && (
              <div className="flex flex-wrap justify-end gap-3 border-t border-[#d9d3c5] px-6 py-5">
                <button
                  type="button"
                  onClick={() => {
                    setEditForm({
                      name: student.name || "",
                      email: student.email || "",
                      rollNo: student.rollNo || "",
                      attendancePercentage: student.attendancePercentage ?? "",
                    });
                    setIsEditing(false);
                  }}
                  disabled={saving}
                  className="rounded-lg border border-[#d9d3c5] bg-white px-5 py-3 font-semibold text-[#374151] transition hover:bg-[#f7f3e8] disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveStudent}
                  disabled={saving}
                  className="rounded-lg bg-[#06284d] px-5 py-3 font-bold text-white transition hover:bg-[#0a3b6d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#06284d]/50 px-4">
          <div className="rounded-2xl overflow-hidden w-full max-w-md border border-[#d9d3c5] bg-[#fffdf8] shadow-2xl">
            <div className="border-b border-[#d9d3c5] bg-[#f7f3e8] px-6 py-4">
              <h2 className="text-xl font-bold text-[#06284d]">
                Delete Student
              </h2>
            </div>

            <div className="px-6 py-6">
              <p className="text-base font-semibold text-[#374151]">
                Delete{" "}
                <span className="font-bold text-[#06284d]">{student.name}</span>
                ?
              </p>
              <p className="mt-3 text-sm leading-6 text-[#6b7280]">
                This student never activated their account. Their record and
                invitation link will be removed. This cannot be undone.
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#d9d3c5] px-6 py-4">
              <button
                type="button"
                onClick={() => setShowDelete(false)}
                disabled={deleting}
                className="rounded-lg border border-[#d9d3c5] bg-white px-5 py-2.5 text-sm font-semibold text-[#374151] hover:bg-[#f7f3e8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteStudent}
                disabled={deleting}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete Student"}
              </button>
            </div>
          </div>
        </div>
      )}

      {statusAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#06284d]/50 px-4">
          <div className="rounded-2xl overflow-hidden w-full max-w-md border border-[#d9d3c5] bg-[#fffdf8] shadow-2xl">
            <div className="border-b border-[#d9d3c5] bg-[#f7f3e8] px-6 py-4">
              <h2 className="text-xl font-bold text-[#06284d]">
                {statusAction === "suspend"
                  ? "Suspend Student"
                  : "Reactivate Student"}
              </h2>
            </div>

            <div className="px-6 py-6">
              <p className="text-base font-semibold text-[#374151]">
                Are you sure you want to{" "}
                {statusAction === "suspend" ? "suspend" : "reactivate"}{" "}
                <span className="font-bold text-[#06284d]">{student.name}</span>
                ?
              </p>

              <p className="mt-3 text-sm leading-6 text-[#6b7280]">
                {statusAction === "suspend"
                  ? "The student will no longer be able to access the voting system."
                  : "The student will regain access to the voting system."}
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t border-[#d9d3c5] px-6 py-4">
              <button
                type="button"
                onClick={() => setStatusAction(null)}
                disabled={statusUpdating}
                className="rounded-lg border border-[#d9d3c5] bg-white px-5 py-2.5 text-sm font-semibold text-[#374151] hover:bg-[#f7f3e8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleStatusChange}
                disabled={statusUpdating}
                className={
                  statusAction === "suspend"
                    ? "bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    : "bg-green-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                }
              >
                {statusUpdating
                  ? "Updating..."
                  : statusAction === "suspend"
                    ? "Suspend Student"
                    : "Reactivate Student"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDetails;
