import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/api";
import StudentSidebar from "../../components/student/StudentSidebar";
import { toast } from "react-toastify";

function StudentElectionDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [statement, setStatement] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [myCandidacy, setMyCandidacy] = useState(null);
  const [candidacyLoading, setCandidacyLoading] = useState(true);

  useEffect(() => {
    const fetchElection = async () => {
      try {
        const response = await api.get(`/elections/${id}`);
        setElection(response.data.data);
      } catch (error) {
        console.error("Failed to fetch election:", error);
        toast.error(
          error.response?.data?.message || "Failed to load election details.",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchElection();
  }, [id]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get(`/elections/${id}/categories`);
        setCategories(response.data.data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        toast.error(
          error.response?.data?.message || "Failed to load election posts.",
        );
      }
    };
    fetchCategories();
  }, [id]);

  const handleSubmitApplication = async () => {
    if (!selectedCategory) {
      return;
    }
    try {
      setSubmitting(true);
      const response = await api.post(
        `/elections/${id}/categories/${selectedCategory._id}/candidates`,
        {
          statement: statement.trim(),
        },
      );
      toast.success("Candidate application submitted successfully.");

      setApplicationSubmitted(true);

      navigate("/student/candidacy");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to submit candidate application.",
      );
    } finally {
      setSubmitting(false);
    }
  };
  useEffect(() => {
    const fetchMyCandidacy = async () => {
      try {
        // Ask only about THIS election. "/candidates/me" without an election
        // returns the student's latest candidacy from any election.
        const response = await api.get(`/elections/${id}/candidates/me`);

        setMyCandidacy(response.data.data);

        if (response.data.data) {
          setApplicationSubmitted(true);
        }
      } catch (error) {
        console.error(
          "Failed to fetch my candidacy:",
          error.response?.data || error,
        );
        toast.error(
          error.response?.data?.message || "Failed to load your candidacy.",
        );
      } finally {
        setCandidacyLoading(false);
      }
    };

    fetchMyCandidacy();
  }, [id]);

  const applicationsOpen = election?.status === "application_open";

  // Once the teacher publishes, load the winners (names only).
  const [publishedResults, setPublishedResults] = useState(null);

  useEffect(() => {
    const fetchPublishedResults = async () => {
      try {
        const response = await api.get(`/elections/${id}/results/published`);
        setPublishedResults(response.data.data);
      } catch {
        setPublishedResults(null);
      }
    };

    if (election?.resultsPublishedAt) {
      fetchPublishedResults();
    }
  }, [election, id]);
  if (loading) {
    return <div className="p-8">Loading election...</div>;
  }
  if (!election) {
    return <div className="p-8">Election not found.</div>;
  }
  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f3e8]">
      <StudentSidebar />

      <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#8b6f47]">
              Student Election
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#06284d]">
              {election.title}
            </h1>

            <p className="mt-3 text-gray-600">{election.description}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Academic Year
                </p>
                <p className="mt-1 font-semibold text-[#06284d]">
                  {election.academicYear}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Class
                </p>
                <p className="mt-1 font-semibold text-[#06284d]">
                  {election.className}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Status
                </p>
                <p className="mt-1 font-semibold text-[#06284d]">
                  {election.status === "application_open"
                    ? "Application Open"
                    : election.status === "voting_open"
                      ? "Voting Open"
                      : election.status === "review"
                        ? "Under Review"
                        : election.status === "closed"
                          ? "Closed"
                          : election.status === "cancelled"
                            ? "Cancelled"
                            : "Draft"}
                </p>
              </div>
            </div>
          </div>
          {publishedResults && (
            <section className="mt-6 rounded-2xl border border-[#e7c46a] bg-[#fffaf0] p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Results
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#06284d]">
                Winners
              </h2>
              <ul className="mt-4 divide-y divide-[#efe3c8]">
                {publishedResults.posts.map((post) => (
                  <li
                    key={post.categoryId}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <span className="text-sm text-gray-600">
                      {post.categoryName}
                    </span>
                    <span className="text-sm font-bold text-[#06284d]">
                      {post.winnerName
                        ? post.winnerName
                        : post.isTie
                          ? "Tie: your teacher will decide"
                          : post.hasCandidates
                            ? "No votes cast"
                            : "No candidates"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!myCandidacy && !candidacyLoading && !applicationsOpen && (
            <p className="mt-6 rounded-xl border border-[#e6dccb] bg-[#fffaf0] p-4 text-sm text-[#5f6672]">
              Applications are not open for this election right now.
            </p>
          )}
          {!selectedCategory && (
            <div className="mt-8">
              <div className="mt-4 space-y-3">
                {categories.map((category) => (
                  <div
                    key={category._id}
                    className={`rounded-2xl border p-6 shadow-sm transition ${
                      selectedCategory?._id === category._id
                        ? "border-[#06284d] bg-[#f1f5f9]"
                        : "border-[#ddd5c7] bg-white"
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                          Election Post
                        </p>

                        <h3 className="mt-2 text-xl font-bold text-[#06284d]">
                          {category.name}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-600">
                          {category.description}
                        </p>
                      </div>

                      {category.isActive &&
                        !myCandidacy &&
                        applicationsOpen && (
                          <button
                            type="button"
                            onClick={() => setSelectedCategory(category)}
                            className="shrink-0 rounded-lg bg-[#06284d] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                          >
                            Apply for this post
                          </button>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {selectedCategory && !applicationSubmitted && (
            <div className="mt-6 rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Candidate Application
              </p>

              <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                Apply for {selectedCategory.name}
              </h2>

              <div className="mt-5">
                <label
                  htmlFor="candidate-statement"
                  className="mb-2 block text-sm font-semibold text-[#06284d]"
                >
                  Candidate Statement
                </label>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Briefly explain why you want to represent your class for this
                  post and what you hope to contribute.
                </p>

                <textarea
                  id="candidate-statement"
                  value={statement}
                  onChange={(e) => setStatement(e.target.value)}
                  rows={5}
                  placeholder="Write your statement ...."
                  className="w-full resize-none rounded-xl border border-[#d8cdbb] bg-[#fffdf8] px-4 py-3 text-sm text-[#374151] outline-none transition focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                />
              </div>
              <div className="mt-5 rounded-xl border border-[#e6dccb] bg-[#fffaf0] p-4">
                <p className="text-sm font-bold text-[#06284d]">
                  Before you apply
                </p>

                <ul className="mt-2 space-y-1 text-sm text-[#5f6672]">
                  <li>• You must meet the minimum attendance requirement.</li>
                  <li>
                    • You need {election.requiredSupporterCount ?? 2} supporters
                    for your application.
                  </li>
                  <li>• You can apply for only one post in this election.</li>
                </ul>
              </div>
              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(null);
                    setStatement("");
                  }}
                  className="w-full rounded-lg border border-[#d8cdbb] px-5 py-2.5 text-sm font-semibold text-[#374151] transition hover:bg-[#f5f1e7] sm:w-auto"
                >
                  Choose a different post
                </button>

                <button
                  type="button"
                  onClick={handleSubmitApplication}
                  disabled={submitting}
                  className="w-full rounded-lg bg-[#06284d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </div>
          )}
          {myCandidacy && (
            <div className="mt-6 rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8b6f47]">
                Candidate Application
              </p>

              <h2 className="mt-2 text-xl font-bold text-[#06284d]">
                Application Submitted
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                You have already applied for a post in this election. You can
                now manage your candidacy and supporters.
              </p>

              <div className="mt-5 rounded-xl border border-[#e6dccb] bg-[#fffaf0] p-4">
                <p className="text-sm font-semibold text-[#06284d]">
                  Candidacy Status
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  {myCandidacy.status === "collecting_supporters"
                    ? "Collecting Supporters"
                    : myCandidacy.status === "ready_for_review"
                      ? "Ready for Review"
                      : myCandidacy.status === "approved"
                        ? "Approved"
                        : myCandidacy.status === "rejected"
                          ? "Rejected"
                          : myCandidacy.status === "withdrawn"
                            ? "Withdrawn"
                            : "Unknown"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/student/candidacy")}
                className="mt-5 rounded-lg bg-[#06284d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
              >
                View My Candidacy
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
export default StudentElectionDetails;
