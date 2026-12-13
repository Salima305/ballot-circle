import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api/api";
import { toast } from "react-toastify";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";

const formatDateTimeLocal = (date) => {
  if (!date) return "";
  const value = new Date(date);
  const offset = value.getTimezoneOffset() * 60000;

  return new Date(value.getTime() - offset).toISOString().slice(0, 16);
};
function EditElection() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    className: "",
    academicYear: "",
    candidateApplicationStart: "",
    candidateApplicationEnd: "",
    votingStart: "",
    votingEnd: "",
    requiredSupporterCount: 2,
    minAttendancePercentage: 75,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchElection = async () => {
      try {
        const response = await api.get(`/elections/${id}`);
        const election = response.data.data;
        setFormData({
          title: election.title || "",
          description: election.description || "",
          className: election.className || "",
          academicYear: election.academicYear || "",
          candidateApplicationStart: formatDateTimeLocal(
            election.candidateApplicationStart,
          ),
          candidateApplicationEnd: formatDateTimeLocal(
            election.candidateApplicationEnd,
          ),
          votingStart: formatDateTimeLocal(election.votingStart),
          votingEnd: formatDateTimeLocal(election.votingEnd),
          requiredSupporterCount: election.requiredSupporterCount ?? 2,
          minAttendancePercentage:
            election.eligibilityPolicy?.minAttendancePercentage ?? 75,
        });
      } catch (error) {
        console.error(error);
        toast.error(
          error.response?.data?.message || "Unable to load election.",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchElection();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);

      const response = await api.put(`/elections/${id}`, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        className: formData.className.trim(),
        academicYear: formData.academicYear.trim(),
        // The date inputs give local time with no time zone (e.g. "2026-12-13T09:30").
        // Convert to a full UTC time here, in the teacher's browser, so the
        // server (which runs in UTC) stores exactly the moment the teacher meant.
        candidateApplicationStart: new Date(formData.candidateApplicationStart).toISOString(),
        candidateApplicationEnd: new Date(formData.candidateApplicationEnd).toISOString(),
        votingStart: new Date(formData.votingStart).toISOString(),
        votingEnd: new Date(formData.votingEnd).toISOString(),
        requiredSupporterCount: Number(formData.requiredSupporterCount),
        minAttendancePercentage: Number(formData.minAttendancePercentage),
      });
      toast.success(response.data.message || "Election updated successfully.");
      navigate(`/teacher/elections/${id}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update election.",
      );
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return (
      <div className="bg-[#f7f3e8] flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#d8d0c0] border-t-[#06284d]" />
          <p className="text-sm font-medium text-[#6b7280]">
            Loading election...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f3e8] min-h-screen p-6">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => navigate(`/teacher/elections/${id}`)}
          className="mb-5 text-sm font-semibold text-[#06284d] hover:underline"
        >
          ← Back to Election Details
        </button>
        <section className="rounded-2xl border border-[#d8d0c0] bg-[#fffdf7] p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#e79a16]">
            Election Management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#06284d]">
            Edit Election
          </h1>

          <p className="mt-2 text-sm text-[#6b7280]">
            Update the election information and schedule.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div>
              <label className="text-sm font-semibold text-[#374151]">
                Election Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                placeholder="Enter election title"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-[#374151]">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                placeholder="Enter election description"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-[#374151]">
                  Class Name
                </label>

                <input
                  type="text"
                  name="className"
                  value={formData.className}
                  onChange={handleChange}
                  className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                  placeholder="Enter class name"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#374151]">
                  Academic Year
                </label>

                <input
                  type="text"
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                  className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                  placeholder="Enter academic year"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-[#374151]">
                  Candidate Application Start
                </label>

                <input
                  type="datetime-local"
                  name="candidateApplicationStart"
                  value={formData.candidateApplicationStart}
                  onChange={handleChange}
                  className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#374151]">
                  Candidate Application End
                </label>

                <input
                  type="datetime-local"
                  name="candidateApplicationEnd"
                  value={formData.candidateApplicationEnd}
                  onChange={handleChange}
                  className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#374151]">
                  Voting Start
                </label>

                <input
                  type="datetime-local"
                  name="votingStart"
                  value={formData.votingStart}
                  onChange={handleChange}
                  className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#374151]">
                  Voting End
                </label>

                <input
                  type="datetime-local"
                  name="votingEnd"
                  value={formData.votingEnd}
                  onChange={handleChange}
                  className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-[#374151]">
                  Required Supporters
                </label>

                <input
                  type="number"
                  min="1"
                  name="requiredSupporterCount"
                  value={formData.requiredSupporterCount}
                  onChange={handleChange}
                  className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-[#374151]">
                  Minimum Attendance for Candidacy (%)
                </label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  name="minAttendancePercentage"
                  value={formData.minAttendancePercentage}
                  onChange={handleChange}
                  className="rounded-lg mt-2 w-full border border-[#d3ccbd] bg-white px-3 py-2 text-sm outline-none focus:border-[#06284d]"
                />
              </div>
            </div>
            <div className="flex justify-end border-t border-[#e5dfd2] pt-5">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#06284d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a3968] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default EditElection;
