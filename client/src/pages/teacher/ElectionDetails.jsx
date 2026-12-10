import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/api";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";
import { toast } from "react-toastify";

function ElectionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState("");
  const [editCategoryDescription, setEditCategoryDescription] = useState("");
  const [categoryToDeactivate, setCategoryToDeactivate] = useState(null);
  const [categoryToActivate, setCategoryToActivate] = useState(null);
  const [votingActionLoading, setVotingActionLoading] = useState(false);
  const [showVotingModal, setShowVotingModal] = useState(false);
  const [pendingVotingAction, setPendingVotingAction] = useState(null);

  useEffect(() => {
    const fetchElection = async () => {
      try {
        const response = await api.get(`/elections/${id}`);
        setElection(response.data.data);
      } catch (error) {
        console.error("Failed to fetch election:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        setCategoryLoading(true);

        const response = await api.get(`/elections/${id}/categories`);

        console.log("CATEGORY API RESPONSE:", response.data);

        setCategories(response.data.data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchElection();
    fetchCategories();
  }, [id]);
  const handleVotingControl = async () => {
    if (!pendingVotingAction) return;

    const action = pendingVotingAction;
    const actionLabel = action === "open" ? "open voting" : "close voting";

    try {
      setVotingActionLoading(true);

      const response = await api.patch(`/elections/${id}/voting-control`, {
        action,
      });

      setElection(response.data.data);
      toast.success(response.data.message);

      setShowVotingModal(false);
      setPendingVotingAction(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          `Unable to ${actionLabel}. Please try again.`,
      );
    } finally {
      setVotingActionLoading(false);
    }
  };
  const handleAddCategory = async () => {
    const name = categoryName.trim();

    if (!name) {
      toast.error("Post name is required.");
      return;
    }

    try {
      const response = await api.post(`/elections/${id}/categories`, {
        name,
        description: categoryDescription.trim(),
      });

      setCategories((previous) => [...previous, response.data.data]);

      setCategoryName("");
      setCategoryDescription("");
      setShowCategoryForm(false);

      toast.success("Post added successfully.");
    } catch (error) {
      console.error("Failed to add post:", error);

      toast.error(error.response?.data?.message || "Unable to add post.");
    }
  };
  const handleEditCategory = async () => {
    const name = editCategoryName.trim();

    if (!name) {
      toast.error("Post name is required.");
      return;
    }

    try {
      const response = await api.put(
        `/elections/${id}/categories/${editingCategory._id}`,
        {
          name,
          description: editCategoryDescription.trim(),
        },
      );

      setCategories((previous) =>
        previous.map((category) =>
          category._id === editingCategory._id ? response.data.data : category,
        ),
      );

      setEditingCategory(null);
      setEditCategoryName("");
      setEditCategoryDescription("");

      toast.success("Post updated successfully.");
    } catch (error) {
      console.error("Failed to update post:", error);

      toast.error(error.response?.data?.message || "Unable to update post.");
    }
  };
  const handleDeactivateCategory = async (category) => {
    if (!categoryToDeactivate) {
      return;
    }
    try {
      const response = await api.patch(
        `/elections/${id}/categories/${categoryToDeactivate._id}/deactivate`,
      );

      setCategories((previous) =>
        previous.map((category) =>
          category._id === categoryToDeactivate._id
            ? { ...category, isActive: false }
            : category,
        ),
      );
      setCategoryToDeactivate(null);

      toast.success("Post deactivated successfully.");
    } catch (error) {
      console.error("Failed to deactivate post:", error);

      toast.error(
        error.response?.data?.message || "Unable to deactivate post.",
      );
    }
  };
  const handleActivateCategory = async () => {
    if (!categoryToActivate) return;

    try {
      await api.patch(
        `/elections/${id}/categories/${categoryToActivate._id}/activate`,
      );

      setCategories((previous) =>
        previous.map((category) =>
          category._id === categoryToActivate._id
            ? { ...category, isActive: true }
            : category,
        ),
      );

      setCategoryToActivate(null);

      toast.success("Post reactivated successfully.");
    } catch (error) {
      console.error("Failed to reactivate post:", error);

      toast.error(
        error.response?.data?.message || "Unable to reactivate post.",
      );
    }
  };
  if (loading) {
    return (
      <div className="stationery-bg flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#d8d0c0] border-t-[#06284d]" />
          <p className="text-sm font-medium text-[#6b7280]">
            Loading election...
          </p>
        </div>
      </div>
    );
  }

  if (!election) {
    return <div>Election not found.</div>;
  }
  console.log("Category to activate:", categoryToActivate);
  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6">
        <div className="mx-auto max-w-5xl">
          <button
            type="button"
            onClick={() => navigate("/teacher/elections")}
            className="mb-5 text-sm font-semibold text-[#06284d] hover:underline"
          >
            ← Back to Elections
          </button>

          <section className="border border-[#d8d0c0] bg-[#fffdf7] p-6 shadow-[0_2px_8px_rgba(6,40,77,0.06)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#e79a16]">
                  Election Details
                </p>

                <h1 className="mt-2 text-3xl font-bold text-[#06284d]">
                  {election.title}
                </h1>

                {election.description && (
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b7280]">
                    {election.description}
                  </p>
                )}
              </div>

              <span
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] ${
                  election.status === "application_open"
                    ? "border-[#e7c46a] bg-[#fff7df] text-[#9a6500]"
                    : election.status === "voting_open"
                      ? "border-[#b7e4c7] bg-[#eefaf2] text-[#187a3d]"
                      : election.status === "review"
                        ? "border-[#c9c3e8] bg-[#f4f1fc] text-[#5b4b91]"
                        : election.status === "closed"
                          ? "border-[#d8d0c0] bg-[#f4f2ed] text-[#77736b]"
                          : election.status === "cancelled"
                            ? "border-[#efb7b7] bg-[#fff4f4] text-[#b42318]"
                            : "border-[#cbd5e1] bg-[#f1f5f9] text-[#475569]"
                }`}
              >
                {election.status.replace("_", " ")}
              </span>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 border-t border-[#e5dfd2] pt-5">
                {election.status === "voting_open" ? (
                  <button
                    type="button"
                    disabled={votingActionLoading}
                    onClick={() => {
                      setPendingVotingAction("close");
                      setShowVotingModal(true);
                    }}
                    className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Close Voting
                  </button>
                ) : election.status === "review" ? (
                  <button
                    type="button"
                    disabled={votingActionLoading}
                    onClick={() => {
                      setPendingVotingAction("open");
                      setShowVotingModal(true);
                    }}
                    className="rounded-lg bg-[#06284d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b3a68] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Open Voting
                  </button>
                ) : election.status === "closed" ? (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/teacher/elections/${id}/results`)
                    }
                    className="rounded-lg bg-[#06284d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                  >
                    View Results
                  </button>
                ) : null}
            </div>
          </section>

          <section className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="border border-[#d8d0c0] bg-[#fffdf7] p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7c766b]">
                Class
              </p>

              <p className="mt-2 text-lg font-semibold text-[#06284d]">
                {election.className}
              </p>
            </div>

            <div className="border border-[#d8d0c0] bg-[#fffdf7] p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#7c766b]">
                Academic Year
              </p>

              <p className="mt-2 text-lg font-semibold text-[#06284d]">
                {election.academicYear}
              </p>
            </div>
          </section>
          <section className="mt-5 border border-[#d8d0c0] bg-[#fffdf7] p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#e79a16]">
                  Election Structure
                </p>

                <h2 className="mt-1 text-lg font-bold text-[#06284d]">
                  Election Categories / Posts
                </h2>

                <p className="mt-1 text-sm text-[#6b7280]">
                  Students can apply for one specific post in this election.
                </p>
              </div>

              {election.status === "draft" && (
                <button
                  type="button"
                  onClick={() => setShowCategoryForm(true)}
                  className="shrink-0 rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                >
                  + Add Post
                </button>
              )}
            </div>
            {showCategoryForm && (
              <div className="mt-5 border border-[#d8d0c0] bg-[#fcfaf5] p-5">
                <h3 className="text-base font-bold text-[#06284d]">
                  Add Election Post
                </h3>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#374151]">
                      Post Name
                    </label>

                    <input
                      type="text"
                      value={categoryName}
                      onChange={(e) => setCategoryName(e.target.value)}
                      placeholder="e.g. President"
                      className="w-full border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#374151]">
                      Description
                    </label>

                    <textarea
                      value={categoryDescription}
                      onChange={(e) => setCategoryDescription(e.target.value)}
                      placeholder="Optional description"
                      rows="3"
                      className="w-full resize-none border border-[#cfc7b8] bg-white px-4 py-3 outline-none focus:border-[#06284d]"
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCategoryForm(false);
                        setCategoryName("");
                        setCategoryDescription("");
                      }}
                      className="border border-[#cfc7b8] bg-white px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#f5f1e7]"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="bg-[#06284d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b3a68]"
                    >
                      Add Post
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-5">
              {categoryLoading ? (
                <p className="text-sm text-[#6b7280]">Loading posts...</p>
              ) : categories.length === 0 ? (
                <div className="border border-dashed border-[#d8d0c0] bg-[#fcfaf5] px-5 py-6 text-center">
                  <p className="font-medium text-[#06284d]">
                    No posts have been added yet.
                  </p>

                  {election.status === "draft" && (
                    <p className="mt-1 text-sm text-[#6b7280]">
                      Add the posts students can apply for in this election.
                    </p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {categories.map((category) => (
                    <div
                      key={category._id}
                      className="group rounded-2xl border border-[#e3dccf] bg-[#fffdf8] p-5 shadow-[0_2px_6px_rgba(6,40,77,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#cfc4b2] hover:shadow-[0_6px_18px_rgba(6,40,77,0.08)]"
                    >
                      <div className="flex min-w-0 items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="truncate text-lg font-bold text-[#06284d]">
                            {category.name}
                          </h3>

                          <p className="mt-2 text-sm leading-6 text-[#6b7280]">
                            {category.description || "No description provided."}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                            category.isActive
                              ? "border-[#b7e4c7] bg-[#eefaf2] text-[#187a3d]"
                              : "border-[#ddd9d0] bg-[#f4f2ed] text-[#77736b]"
                          }`}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      {election.status === "draft" && (
                        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-[#ebe5da] pt-4">
                          {category.isActive ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCategory(category);
                                  setEditCategoryName(category.name);
                                  setEditCategoryDescription(
                                    category.description || "",
                                  );
                                }}
                                className="rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setCategoryToDeactivate(category)
                                }
                                className="rounded-lg border border-[#efb7b7] bg-[#fff7f7] px-4 py-2 text-sm font-semibold text-[#b42318] transition hover:bg-[#fff0f0]"
                              >
                                Deactivate
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setCategoryToActivate(category)}
                              className="rounded-lg border border-[#b7e4c7] bg-[#eefaf2] px-4 py-2 text-sm font-semibold text-[#187a3d] transition hover:bg-[#e1f6e9]"
                            >
                              Reactivate
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="border border-[#d8d0c0] bg-[#fffdf7] p-5">
              <h2 className="text-lg font-bold text-[#06284d]">
                Candidate Application
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs text-[#7c766b]">Application Start</p>

                  <p className="mt-1 text-sm font-semibold text-[#374151]">
                    {new Date(
                      election.candidateApplicationStart,
                    ).toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#7c766b]">Application End</p>

                  <p className="mt-1 text-sm font-semibold text-[#374151]">
                    {new Date(
                      election.candidateApplicationEnd,
                    ).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-[#d8d0c0] bg-[#fffdf7] p-5">
              <h2 className="text-lg font-bold text-[#06284d]">
                Voting Period
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-xs text-[#7c766b]">Voting Start</p>

                  <p className="mt-1 text-sm font-semibold text-[#374151]">
                    {new Date(election.votingStart).toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[#7c766b]">Voting End</p>

                  <p className="mt-1 text-sm font-semibold text-[#374151]">
                    {new Date(election.votingEnd).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </section>
          <section className="mt-5 border border-[#d8d0c0] bg-[#fffdf7] p-5">
            <h2 className="text-lg font-bold text-[#06284d]">Election Rules</h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#7c766b]">Required Supporters</p>

                <p className="mt-1 text-lg font-semibold text-[#06284d]">
                  {election.requiredSupporterCount}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#7c766b]">
                  Minimum Attendance for Candidacy
                </p>

                <p className="mt-1 text-lg font-semibold text-[#06284d]">
                  {election.eligibilityPolicy?.minAttendancePercentage ?? 75}%
                </p>
              </div>
            </div>
          </section>

          {editingCategory && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
              <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#06284d]">
                      Edit Post
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Update the post name or description.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="text-xl text-gray-400 hover:text-gray-700"
                  >
                    ×
                  </button>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#06284d]">
                      Post Name
                    </label>

                    <input
                      type="text"
                      value={editCategoryName}
                      onChange={(e) => setEditCategoryName(e.target.value)}
                      className="w-full rounded-lg border border-[#d8cdbb] bg-[#fffdf8] px-4 py-3 outline-none focus:border-[#06284d]"
                      placeholder="Enter post name"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#06284d]">
                      Description
                    </label>

                    <textarea
                      value={editCategoryDescription}
                      onChange={(e) =>
                        setEditCategoryDescription(e.target.value)
                      }
                      rows={4}
                      className="w-full rounded-lg border border-[#d8cdbb] bg-[#fffdf8] px-4 py-3 outline-none focus:border-[#06284d]"
                      placeholder="Enter post description"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="rounded-lg border border-[#d8cdbb] px-5 py-2.5 text-sm font-medium text-[#06284d]"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleEditCategory}
                    className="rounded-lg bg-[#06284d] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#0b3a68]"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        {categoryToDeactivate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#06284d]/40 px-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#d8d0c0] bg-[#fffdf7] shadow-2xl">
              <div className="border-b border-[#e8e0d2] px-6 py-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50">
                    <span className="text-xl text-red-600">!</span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#06284d]">
                      Deactivate Post?
                    </h2>

                    <p className="mt-1 text-sm leading-5 text-[#6b7280]">
                      You are about to deactivate this election post.
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-5">
                <div className="rounded-lg border border-[#e8e0d2] bg-[#fcfaf5] px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#8b6f47]">
                    Post
                  </p>

                  <p className="mt-1 font-semibold text-[#06284d]">
                    {categoryToDeactivate.name}
                  </p>
                </div>

                <p className="mt-4 text-sm leading-6 text-[#6b7280]">
                  Students will no longer be able to apply for this post. The
                  post will remain part of the election record.
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#e8e0d2] bg-[#fcfaf5] px-6 py-4">
                <button
                  type="button"
                  onClick={() => setCategoryToDeactivate(null)}
                  className="rounded-lg border border-[#d8cdbb] bg-white px-5 py-2.5 text-sm font-semibold text-[#374151] transition hover:bg-[#f5f1e7]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDeactivateCategory}
                  className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Deactivate Post
                </button>
              </div>
            </div>
          </div>
        )}
        {categoryToActivate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <h2 className="text-xl font-bold text-[#06284d]">
                Reactivate Post?
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Are you sure you want to reactivate{" "}
                <span className="font-semibold text-[#06284d]">
                  {categoryToActivate.name}
                </span>
                ?
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setCategoryToActivate(null)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleActivateCategory}
                  className="w-full rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 sm:w-auto"
                >
                  Reactivate
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      {showVotingModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06284d]/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !votingActionLoading) {
              setShowVotingModal(false);
              setPendingVotingAction(null);
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="voting-modal-title"
            aria-describedby="voting-modal-description"
            className="w-full max-w-md rounded-2xl border border-[#e5dfd2] bg-[#fffdf8] p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-xl text-amber-700">
              !
            </div>

            <h2
              id="voting-modal-title"
              className="text-xl font-bold text-[#06284d]"
            >
              {pendingVotingAction === "open"
                ? "Open voting?"
                : "Close voting?"}
            </h2>

            <p
              id="voting-modal-description"
              className="mt-3 text-sm leading-6 text-gray-600"
            >
              {pendingVotingAction === "open"
                ? "Eligible students will be able to cast their votes once the server confirms voting is open."
                : "Students will no longer be able to submit votes once voting is closed. This action may not be reversible."}
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={votingActionLoading}
                onClick={() => {
                  setShowVotingModal(false);
                  setPendingVotingAction(null);
                }}
                className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={votingActionLoading || !pendingVotingAction}
                onClick={handleVotingControl}
                className={`rounded-lg px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  pendingVotingAction === "close"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-[#06284d] hover:bg-[#0b3a68]"
                }`}
              >
                {votingActionLoading
                  ? "Processing..."
                  : pendingVotingAction === "open"
                    ? "Confirm & Open"
                    : "Confirm & Close"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default ElectionDetails;
