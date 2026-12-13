import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";

function CreateElection() {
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
    minAttendancePercentage: 80,
    categories: [],
  });
  const [loading, setLoading] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("Election title is required.");
      return;
    }
    if (!formData.className.trim()) {
      toast.error("Class name is required.");
      return;
    }

    if (!formData.academicYear.trim()) {
      toast.error("Academic year is required.");
      return;
    }

    if (!formData.candidateApplicationStart) {
      toast.error("Candidate application start time is required.");
      return;
    }

    if (!formData.candidateApplicationEnd) {
      toast.error("Candidate application end time is required.");
      return;
    }

    if (!formData.votingStart) {
      toast.error("Voting start time is required.");
      return;
    }

    if (!formData.votingEnd) {
      toast.error("Voting end time is required.");
      return;
    }
    const applicationStart = new Date(formData.candidateApplicationStart);
    const applicationEnd = new Date(formData.candidateApplicationEnd);
    const votingStart = new Date(formData.votingStart);
    const votingEnd = new Date(formData.votingEnd);

    if (applicationStart >= applicationEnd) {
      toast.error("Candidate application start must be before the end time.");
      return;
    }
    if (applicationEnd > votingStart) {
      toast.error("Candidate application must end before voting starts.");
      return;
    }
    if (votingStart >= votingEnd) {
      toast.error("Voting start must be before the end time.");
      return;
    }
    const requiredSupporters = Number(formData.requiredSupporterCount);
    const minAttendance = Number(formData.minAttendancePercentage);
    if (!Number.isInteger(requiredSupporters) || requiredSupporters < 1) {
      toast.error("Required supporters must be at least 1.");
      return;
    }
    if (minAttendance < 0 || minAttendance > 100) {
      toast.error("Minimum attendance must be between 0 and 100.");
      return;
    }
    try {
      setLoading(true);
      const response = await api.post("/elections", {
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
        requiredSupporterCount: requiredSupporters,
        minAttendancePercentage: minAttendance,
      });
      const createdElection = response.data.data;
      for (const category of formData.categories) {
        await api.post(`/elections/${createdElection.electionId}/categories`, {
          name: category.name,
          description: category.description,
        });
      }

      toast.success(response.data.message || "Election created successfully.");

      navigate(`/teacher/elections/${createdElection.electionId}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to create election.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6">
            <p className="text-sm font-bold uppercase tracking-wide text-[#f59e0b]">
              Election Management
            </p>

            <h1 className="mt-1 text-3xl font-bold text-[#06284d]">
              Create Election
            </h1>

            <p className="mt-1 text-sm text-[#6b7280]">
              Set up a new classroom election.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#d9d3c5] bg-[#fffdf8] p-6 shadow-sm"
          >
            <section>
              <h2 className="text-xl font-bold text-[#06284d]">
                Basic Information
              </h2>

              <div className="mt-4 grid gap-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">
                    Election Title
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter election title"
                    className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter election description"
                    rows="4"
                    className="rounded-lg w-full resize-none border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#374151]">
                      Class Name
                    </label>

                    <input
                      type="text"
                      name="className"
                      value={formData.className}
                      onChange={handleChange}
                      placeholder="Enter class name"
                      className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#374151]">
                      Academic Year
                    </label>

                    <input
                      type="text"
                      name="academicYear"
                      value={formData.academicYear}
                      onChange={handleChange}
                      placeholder="e.g. 2026-2027"
                      className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-6 border-t border-[#e2ddd2] pt-6">
              <h2 className="text-xl font-bold text-[#06284d]">
                Candidate Application
              </h2>

              <div className="mt-4 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">
                    Application Start
                  </label>

                  <input
                    type="datetime-local"
                    name="candidateApplicationStart"
                    value={formData.candidateApplicationStart}
                    onChange={handleChange}
                    className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">
                    Application End
                  </label>

                  <input
                    type="datetime-local"
                    name="candidateApplicationEnd"
                    value={formData.candidateApplicationEnd}
                    onChange={handleChange}
                    className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                  />
                </div>
              </div>
            </section>

            <section className="mt-6 border-t border-[#e2ddd2] pt-6">
              <h2 className="text-xl font-bold text-[#06284d]">
                Voting Schedule
              </h2>

              <div className="mt-4 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">
                    Voting Start
                  </label>

                  <input
                    type="datetime-local"
                    name="votingStart"
                    value={formData.votingStart}
                    onChange={handleChange}
                    className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">
                    Voting End
                  </label>

                  <input
                    type="datetime-local"
                    name="votingEnd"
                    value={formData.votingEnd}
                    onChange={handleChange}
                    className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                  />
                </div>
              </div>
            </section>

            <section className="mt-6 border-t border-[#e2ddd2] pt-6">
              <h2 className="text-xl font-bold text-[#06284d]">
                Election Rules
              </h2>

              <div className="mt-4 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">
                    Required Supporters
                  </label>

                  <input
                    type="number"
                    min="1"
                    name="requiredSupporterCount"
                    value={formData.requiredSupporterCount}
                    onChange={handleChange}
                    className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#374151]">
                    Minimum Attendance for Candidacy (%)
                  </label>

                  <input
                    type="number"
                    min="0"
                    max="100"
                    name="minAttendancePercentage"
                    value={formData.minAttendancePercentage}
                    onChange={handleChange}
                    className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                  />
                </div>
              </div>
            </section>
            <section className="mt-6 border-t border-[#e2ddd2] pt-6">
              <h2 className="text-xl font-bold text-[#06284d]">
                Election Posts
              </h2>

              <p className="mt-1 text-sm text-[#6b7280]">
                Add the posts students can apply for in this election.
              </p>

              <div className="flex-1 space-y-3">
                <input
                  type="text"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Enter post name (e.g. President)"
                  className="rounded-lg w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                />

                <textarea
                  value={categoryDescription}
                  onChange={(e) => setCategoryDescription(e.target.value)}
                  placeholder="Enter post description"
                  rows={2}
                  className="rounded-lg w-full resize-none border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const name = categoryName.trim();

                  if (!name) {
                    toast.error("Post name is required.");
                    return;
                  }

                  if (
                    formData.categories.some(
                      (category) =>
                        category.name.toLowerCase() === name.toLowerCase(),
                    )
                  ) {
                    toast.error("This post has already been added.");
                    return;
                  }

                  setFormData((previous) => ({
                    ...previous,
                    categories: [
                      ...previous.categories,
                      {
                        name,
                        description: categoryDescription.trim(),
                      },
                    ],
                  }));

                  setCategoryName("");
                  setCategoryDescription("");
                }}
                className="rounded-lg bg-[#06284d] px-5 py-3 font-semibold text-white hover:bg-[#0b3a68]"
              >
                + Add Post
              </button>

              {formData.categories.length > 0 && (
                <div className="mt-4 space-y-2">
                  {formData.categories.map((category, index) => (
                    <div
                      key={`${category.name}-${index}`}
                      className="rounded-2xl flex items-center justify-between border border-[#d8d0c0] bg-white px-4 py-3"
                    >
                      <div>
                        <p className="font-medium text-[#06284d]">
                          {category.name}
                        </p>

                        {category.description && (
                          <p className="mt-1 text-sm text-gray-500">
                            {category.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((previous) => ({
                            ...previous,
                            categories: previous.categories.filter(
                              (_, categoryIndex) => categoryIndex !== index,
                            ),
                          }));
                        }}
                        className="text-sm font-semibold text-red-600 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <div className="mt-6 flex justify-end gap-3 border-t border-[#e2ddd2] pt-6">
              <button
                type="button"
                onClick={() => navigate("/teacher/elections")}
                className="rounded-lg border border-[#cfc7b8] bg-white px-5 py-3 font-semibold text-[#374151] hover:bg-[#f5f1e7]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-[#f59e0b] px-6 py-3 font-bold text-white hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating..." : "Create Election"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default CreateElection;
