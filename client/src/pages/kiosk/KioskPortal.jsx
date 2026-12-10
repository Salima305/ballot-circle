import { useState } from "react";
import api from "../../api/api";
import { toast } from "react-toastify";

function KioskPortal() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [studentSession, setStudentSession] = useState(null);
  const [elections, setElections] = useState([]);
  const [electionsLoading, setElectionsLoading] = useState(false);
  const [electionsError, setElectionsError] = useState("");
  const [selectedElection, setSelectedElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState({});
  const [voteLoading, setVoteLoading] = useState(false);
  const [voteError, setVoteError] = useState("");
  const [voteSuccess, setVoteSuccess] = useState("");
  const [showVoteReview, setShowVoteReview] = useState(false);
  const [alreadyVoted, setAlreadyVoted] = useState(false);

  // Clears the student's session so the next student can sign in.
  const resetKiosk = () => {
    setStudentSession(null);
    setElections([]);
    setSelectedElection(null);
    setCandidates([]);
    setSelectedCandidates({});
    setShowVoteReview(false);
    setVoteError("");
    setElectionsError("");
    setVoteSuccess("");
    setAlreadyVoted(false);
  };

  const fetchActiveElections = async (accessToken) => {
    setElectionsLoading(true);
    setElectionsError("");

    try {
      const response = await api.get("/elections/active", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        skipAuthRefresh: true,
      });

      setElections(response.data.data);
    } catch (err) {
      setElectionsError(
        err.response?.data?.message || "Unable to load active elections.",
      );
    } finally {
      setElectionsLoading(false);
    }
  };

  const fetchCandidates = async (electionId, accessToken) => {
    setCandidates([]);
    setSelectedCandidates({});
    setVoteError("");
    setVoteSuccess("");

    try {
      const response = await api.get(
        `/elections/${electionId}/candidates/approved`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          skipAuthRefresh: true,
        },
      );

      setCandidates(response.data.data);
    } catch (err) {
      setVoteError(err.response?.data?.message || "Unable to load candidates.");
    }
  };

  // Before showing candidates, ask the server whether this student has
  // already voted in the election, so they learn it straight away.
  const handleSelectElection = async (election) => {
    setSelectedElection(election);
    setAlreadyVoted(false);
    setVoteError("");
    setVoteSuccess("");

    try {
      const response = await api.get(`/elections/${election._id}/votes/me`, {
        headers: {
          Authorization: `Bearer ${studentSession.accessToken}`,
        },
        skipAuthRefresh: true,
      });

      if (response.data.data?.hasVoted) {
        setAlreadyVoted(true);
        setCandidates([]);
        setSelectedCandidates({});
        setTimeout(resetKiosk, 4000);
        return;
      }
    } catch {
      // If this check fails, carry on: the server still refuses a second vote.
    }

    fetchCandidates(election._id, studentSession.accessToken);
  };

  const handleConfirmVote = async () => {
    if (!studentSession || !selectedElection) {
      setVoteError("Your voting session is missing. Please sign in again.");
      return;
    }
    const categoryIds = [
      ...new Set(candidates.map((candidate) => String(candidate.categoryId))),
    ];
    const allCategoriesSelected = categoryIds.every(
      (categoryId) => selectedCandidates[categoryId],
    );

    if (!allCategoriesSelected) {
      setVoteError("Please select a candidate for every category.");
      return;
    }
    setVoteLoading(true);
    setVoteError("");
    setVoteSuccess("");
    try {
      const selections = categoryIds.map((categoryId) => ({
        categoryId,
        candidateId: selectedCandidates[categoryId],
      }));

      await api.post(
        `/elections/${selectedElection._id}/votes/batch`,
        { selections },
        {
          headers: {
            Authorization: `Bearer ${studentSession.accessToken}`,
          },
          skipAuthRefresh: true,
        },
      );

      setVoteSuccess("Your votes have been submitted successfully.");
      toast.success("Your votes have been submitted successfully.");
      setShowVoteReview(false);

      setTimeout(resetKiosk, 3000);
    } catch (err) {
      setVoteError(
        err.response?.data?.message ||
          "Unable to submit your vote. Please contact your teacher.",
      );
      toast.error(
        err.response?.data?.message || "Failed to submit your votes.",
      );
    } finally {
      setVoteLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/student/kiosk-login", {
        email,
        password,
      });

      const { student, accessToken } = response.data.data;

      setStudentSession({
        student,
        accessToken,
      });
      await fetchActiveElections(accessToken);
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f3e8] p-4 sm:p-6">
      <section className="w-full max-w-md rounded-2xl border border-[#e5dccb] bg-[#fffdf8] p-6 shadow-lg sm:p-8">
        <header className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#06284d] text-2xl font-bold text-[#f59e0b]">
            B
          </div>

          <h1 className="mt-4 text-2xl font-bold text-[#06284d] sm:text-3xl">
            BallotCircle
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            Your classroom, your voice, your vote.
          </p>
        </header>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-[#06284d]">
            Student Voting Kiosk
          </h2>

          {!studentSession ? (
            <p className="mt-1 text-sm text-gray-600">
              Sign in to access your classroom election.
            </p>
          ) : (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-800">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              Student session active
            </div>
          )}

          {!studentSession && (
            <form onSubmit={handleLogin} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[#06284d]"
                >
                  Student Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your student email"
                  autoComplete="username"
                  required
                  className="w-full rounded-xl border border-[#d8d2c5] bg-white px-4 py-3 text-sm text-[#06284d] outline-none transition placeholder:text-gray-400 focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-[#06284d]"
                >
                  Password
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="w-full rounded-xl border border-[#d8d2c5] bg-white px-4 py-3 text-sm text-[#06284d] outline-none transition placeholder:text-gray-400 focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/15"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#06284d] px-4 py-3 font-semibold text-white transition hover:bg-[#0a3968] focus:outline-none focus:ring-2 focus:ring-[#f59e0b] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In to Vote"}
              </button>
            </form>
          )}
          {studentSession && (
            <section className="mx-auto mt-8 w-full max-w-3xl">
              <h2 className="text-2xl font-bold text-[#06284d]">
                Active Elections
              </h2>

              {electionsLoading && (
                <p className="mt-4 text-gray-600">Loading elections...</p>
              )}

              {electionsError && (
                <p className="mt-4 text-red-600" role="alert">
                  {electionsError}
                </p>
              )}

              {!electionsLoading &&
                !electionsError &&
                elections.length === 0 && (
                  <div className="mt-6 rounded-2xl border border-[#e7dcc8] bg-[#fffdf8] px-6 py-8 text-center">
                    <h3 className="text-lg font-semibold text-[#06284d]">
                      No elections available
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
                      There are no elections open for voting right now. Please
                      check with your teacher if you think an election should be
                      available.
                    </p>
                  </div>
                )}

              <div className="mt-5 space-y-4">
                {elections.map((election) => (
                  <article
                    key={election._id}
                    className="rounded-xl border border-[#e5dccb] bg-[#fffdf8] p-5 shadow-sm"
                  >
                    <h3 className="text-lg font-semibold text-[#06284d]">
                      {election.title}
                    </h3>

                    {election.description && (
                      <p className="mt-2 text-sm text-gray-600">
                        {election.description}
                      </p>
                    )}

                    <p className="mt-3 text-sm text-gray-600">
                      Class: {election.className}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectElection(election)}
                      className="mt-4 w-full rounded-xl bg-[#06284d] px-4 py-3 font-semibold text-white transition hover:bg-[#0a3968] focus:outline-none focus:ring-2 focus:ring-[#f59e0b] focus:ring-offset-2"
                    >
                      Select Election
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
          {selectedElection && alreadyVoted && (
            <section
              role="status"
              className="mt-8 rounded-xl border border-green-200 bg-green-50 p-5 text-center"
            >
              <h2 className="text-lg font-bold text-[#06284d]">
                You have already voted in {selectedElection.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-green-800">
                Thank you! Your ballot is recorded. This session will close in a
                few seconds.
              </p>
            </section>
          )}
          {selectedElection && !alreadyVoted && (
            <section className="mt-8">
              {showVoteReview && (
                <div className="mb-6 rounded-xl border border-[#f3d59b] bg-[#fff7e6] p-5">
                  <h3 className="text-xl font-bold text-[#06284d]">
                    Review Your Vote
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Check your selections for each category before continuing.
                  </p>

                  <div className="mt-4 space-y-3">
                    {Object.entries(selectedCandidates).map(
                      ([categoryId, candidateId]) => {
                        const candidate = candidates.find(
                          (item) =>
                            item.candidateId === candidateId &&
                            String(item.categoryId) === String(categoryId),
                        );

                        if (!candidate) return null;

                        return (
                          <div
                            key={categoryId}
                            className="rounded-lg border border-[#e5dccb] bg-[#fffdf8] p-4"
                          >
                            <p className="text-sm font-medium text-gray-500">
                              {candidate.categoryName}
                            </p>

                            <p className="mt-1 font-semibold text-[#06284d]">
                              {candidate.name}
                            </p>
                          </div>
                        );
                      },
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowVoteReview(false)}
                    className="mt-5 w-full rounded-xl border border-[#06284d] px-4 py-3 font-semibold text-[#06284d] transition hover:bg-[#06284d] hover:text-white"
                  >
                    Back to Candidates
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmVote}
                    disabled={voteLoading}
                    className="mt-3 w-full rounded-xl bg-[#06284d] px-4 py-3 font-semibold text-white transition hover:bg-[#0a3968] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {voteLoading ? "Submitting Vote..." : "Confirm Vote"}
                  </button>
                </div>
              )}
              {!showVoteReview && (
                <h2 className="text-xl font-bold text-[#06284d]">
                  Candidates for {selectedElection.title}
                </h2>
              )}

              {voteError && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {voteError}
                </p>
              )}
              {voteSuccess && (
                <div
                  role="status"
                  className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
                >
                  {voteSuccess}
                </div>
              )}

              {!showVoteReview && (
                <>
                  {candidates.length === 0 && !voteError && (
                    <p className="mt-4 text-sm text-gray-600">
                      No approved candidates are available for this election.
                    </p>
                  )}

                  <div className="mt-4 space-y-6">
                    {[
                      ...new Set(
                        candidates.map((candidate) => candidate.categoryId),
                      ),
                    ].map((categoryId) => {
                      const categoryCandidates = candidates.filter(
                        (candidate) => candidate.categoryId === categoryId,
                      );

                      const categoryName = categoryCandidates[0]?.categoryName;

                      return (
                        <section
                          key={categoryId}
                          className="rounded-xl border border-[#e5dccb] bg-white p-4 sm:p-5"
                        >
                          <h3 className="text-lg font-bold text-[#06284d]">
                            {categoryName}
                          </h3>

                          <div className="mt-4 space-y-3">
                            {categoryCandidates.map((candidate) => (
                              <article
                                key={candidate.candidateId}
                                className="rounded-lg border border-[#e5dccb] p-4"
                              >
                                <h4 className="font-semibold text-[#06284d]">
                                  {candidate.name}
                                </h4>

                                {candidate.statement && (
                                  <p className="mt-2 text-sm leading-6 text-gray-600">
                                    {candidate.statement}
                                  </p>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedCandidates((prev) => ({
                                      ...prev,
                                      [categoryId]: candidate.candidateId,
                                    }))
                                  }
                                  className={`mt-3 w-full rounded-xl border px-4 py-2.5 font-semibold transition ${
                                    selectedCandidates[categoryId] ===
                                    candidate.candidateId
                                      ? "border-[#06284d] bg-[#06284d] text-white"
                                      : "border-[#06284d] text-[#06284d] hover:bg-[#06284d] hover:text-white"
                                  }`}
                                >
                                  {selectedCandidates[categoryId] ===
                                  candidate.candidateId
                                    ? "Selected"
                                    : "Select Candidate"}
                                </button>
                              </article>
                            ))}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setVoteError("");
                      setVoteSuccess("");
                      setShowVoteReview(true);
                    }}
                    disabled={
                      candidates.length === 0 ||
                      new Set(
                        candidates.map((candidate) => candidate.categoryId),
                      ).size !== Object.keys(selectedCandidates).length
                    }
                    className="mt-6 w-full rounded-xl bg-[#f59e0b] px-4 py-3 font-bold text-[#06284d] transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Review My Vote
                  </button>
                </>
              )}
            </section>
          )}
          <div className="mt-6 rounded-xl border border-[#f3d59b] bg-[#fff7e6] p-3">
            <p className="text-center text-xs leading-5 text-[#78520b]">
              Your vote is private. Please use the designated classroom voting
              device. Your session will end after you finish voting.
            </p>
          </div>
        </div>

        <footer className="mt-8 border-t border-[#e5dccb] pt-4 text-center">
          <p className="text-xs text-gray-500">
            Secure Classroom Election Portal
          </p>
        </footer>
      </section>
    </main>
  );
}
export default KioskPortal;
