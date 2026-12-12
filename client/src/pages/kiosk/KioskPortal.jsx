import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiLock, FiMaximize } from "react-icons/fi";
import api from "../../api/api";
import { lockKiosk, unlockKiosk } from "../../utils/kioskLock";
import ExitKioskModal from "../../components/kiosk/ExitKioskModal";
import { playSelectTick, playVoteRecordedBeep } from "../../utils/ballotSounds";
import { toast } from "react-toastify";

function KioskPortal() {
  const navigate = useNavigate();
  const [showExit, setShowExit] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(
    Boolean(document.fullscreenElement),
  );

  // Opening the kiosk locks this tab (see utils/kioskLock.js).
  useEffect(() => {
    lockKiosk();
  }, []);

  // Is any election open for voting right now? null = still checking.
  // Asked with the teacher's session (the kiosk is signed in as the teacher).
  const [votingOpen, setVotingOpen] = useState(null);

  const checkVotingStatus = async () => {
    try {
      const response = await api.get("/elections", {
        params: { status: "voting_open" },
      });
      const now = new Date();
      const openNow = (response.data.data || []).some(
        (election) =>
          new Date(election.votingStart) <= now &&
          new Date(election.votingEnd) > now,
      );
      setVotingOpen(openNow);
    } catch {
      // If the check itself fails, keep the sign-in form available:
      // the server still refuses any ballot outside the voting time.
      setVotingOpen((current) => (current === null ? true : current));
    }
  };

  // Check now and every 30 seconds, so the kiosk locks itself when the
  // end time is reached or every eligible student has voted.
  useEffect(() => {
    checkVotingStatus();
    const timer = setInterval(checkVotingStatus, 30 * 1000);
    return () => clearInterval(timer);
  }, []);

  // Keep the "Full screen" button in step when Esc leaves full screen.
  useEffect(() => {
    const handleChange = () =>
      setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", handleChange);
    return () => document.removeEventListener("fullscreenchange", handleChange);
  }, []);

  const enterFullscreen = () => {
    document.documentElement.requestFullscreen?.().catch(() => {
      toast.error("Full screen is not available in this browser.");
    });
  };

  // Called after the teacher's password is confirmed by the server.
  const handleExitConfirmed = () => {
    unlockKiosk();
    setShowExit(false);
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }

    // Opened from the sidebar (window.open): close this tab, so the teacher
    // is back in the original dashboard tab instead of having two.
    window.close();

    // The browser only lets a page close a tab that a script opened. If the
    // kiosk was opened by typing /kiosk, the tab is still here a moment
    // later, so show the dashboard in it instead.
    setTimeout(() => {
      if (!window.closed) {
        navigate("/teacher/dashboard", { replace: true });
      }
    }, 300);
  };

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
  // Holds the pending auto-reset timer, so "Done" (or a new session) can
  // cancel it. Otherwise an old timer could end the NEXT student's session.
  const resetTimerRef = useRef(null);

  const scheduleReset = (delayMs) => {
    clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(resetKiosk, delayMs);
  };

  // The current student's kiosk token, kept in a ref so a reset scheduled
  // earlier (by a timer) still knows which token to end.
  const kioskTokenRef = useRef(null);

  // Tell the server to end the kiosk session. After a ballot the server has
  // already ended it, so a 401 here is expected and ignored.
  const endKioskSession = () => {
    const token = kioskTokenRef.current;
    kioskTokenRef.current = null;
    if (!token) return;
    api
      .post("/auth/student/kiosk-logout", null, {
        headers: { Authorization: `Bearer ${token}` },
        skipAuthRefresh: true,
      })
      .catch(() => {});
  };

  const resetKiosk = () => {
    clearTimeout(resetTimerRef.current);
    resetTimerRef.current = null;
    endKioskSession();
    // That ballot may have been the last one (100% turnout): check again.
    checkVotingStatus();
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
        scheduleReset(4000);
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

      playVoteRecordedBeep();
      setVoteSuccess("Your vote has been recorded.");
      setShowVoteReview(false);

      // Like a VVPAT slip: shown for 7 seconds, or until the student taps Done.
      scheduleReset(7000);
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
      const response = await api.post(
        "/auth/student/kiosk-login",
        { email, password },
        // A wrong password is a 401: don't refresh the teacher's session for it.
        { skipAuthRefresh: true },
      );

      const { student, accessToken } = response.data.data;

      kioskTokenRef.current = accessToken;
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
      <section className="w-full max-w-md rounded-2xl border border-[#e5dccb] bg-[#fffdf8] p-6 shadow-lg sm:p-6">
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

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-[#06284d]">
            Student Voting Kiosk
          </h2>

          {!studentSession ? (
            <p className="mt-1 text-sm text-gray-600">
              Sign in to access your classroom election.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-green-800">
                <span className="h-2 w-2 rounded-full bg-green-600" />
                Student session active
              </div>

              {/* Lets a student leave without voting, so the kiosk is free
                  for the next student. Hidden once the vote is recorded. */}
              {!voteSuccess && (
                <button
                  type="button"
                  onClick={resetKiosk}
                  disabled={voteLoading}
                  className="rounded-lg border border-[#d9d3c5] px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-[#f7f3e8] disabled:opacity-60"
                >
                  End session
                </button>
              )}
            </div>
          )}

          {!studentSession && votingOpen === null && (
            <p className="mt-6 text-sm text-gray-600">
              Checking voting status...
            </p>
          )}

          {/* Locked: no election is open for voting right now (the end time
              passed, every eligible student voted, or it hasn't started). */}
          {!studentSession && votingOpen === false && (
            <div className="mt-6 rounded-2xl border border-[#e5dccb] bg-[#f7f3e8] p-6 text-center">
              <FiLock className="mx-auto h-8 w-8 text-[#06284d]" />
              <p className="mt-3 text-lg font-bold text-[#06284d]">
                Voting is closed
              </p>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                No election is open for voting right now. When voting ends, the
                teacher is notified by email.
              </p>
            </div>
          )}

          {!studentSession && votingOpen && (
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
            <section className="mx-auto mt-6 w-full max-w-3xl">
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
                  <div className="mt-6 rounded-2xl border border-[#e7dcc8] bg-[#fffdf8] px-6 py-6 text-center">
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
              className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5 text-center"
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
            <section className="mt-6">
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
              {!showVoteReview && !voteSuccess && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6d2f]">
                    Ballot
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#06284d]">
                    {selectedElection.title}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Press the blue button next to the candidate you choose for
                    each post.
                  </p>
                </div>
              )}

              {voteError && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {voteError}
                </p>
              )}
              {voteSuccess && (
                <div
                  role="status"
                  className="mx-auto mt-2 max-w-sm rounded-md border-2 border-dashed border-[#c9b98f] bg-white px-6 py-5 text-center shadow-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6d2f]">
                    Ballot slip
                  </p>
                  <p className="mt-1 text-lg font-bold text-[#06284d]">
                    {voteSuccess}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-dashed border-[#d8cdb6] pt-4 text-left text-sm">
                    {Object.entries(selectedCandidates).map(
                      ([categoryId, candidateId]) => {
                        const candidate = candidates.find(
                          (item) =>
                            item.candidateId === candidateId &&
                            String(item.categoryId) === String(categoryId),
                        );
                        if (!candidate) return null;
                        return (
                          <li
                            key={categoryId}
                            className="flex justify-between gap-4"
                          >
                            <span className="text-gray-600">
                              {candidate.categoryName}
                            </span>
                            <span className="font-semibold text-[#06284d]">
                              {candidate.name}
                            </span>
                          </li>
                        );
                      },
                    )}
                  </ul>
                  <p className="mt-4 text-xs text-gray-500">
                    Thank you for voting. This screen closes in a few seconds.
                  </p>
                  <button
                    type="button"
                    onClick={resetKiosk}
                    className="mt-4 w-full rounded-lg bg-[#06284d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                  >
                    Done
                  </button>
                </div>
              )}

              {!showVoteReview && !voteSuccess && (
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
                          className="overflow-hidden rounded-xl border-2 border-[#cfc6b4] bg-[#efece4] shadow-inner"
                        >
                          <div className="flex items-center justify-between bg-[#06284d] px-4 py-2.5">
                            <h3 className="text-base font-bold text-white">
                              {categoryName}
                            </h3>
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#f5c77a]">
                              Choose one
                            </span>
                          </div>

                          <ol className="divide-y divide-[#d6cfbf]">
                            {categoryCandidates.map((candidate, index) => {
                              const isSelected =
                                selectedCandidates[categoryId] ===
                                candidate.candidateId;

                              return (
                                <li
                                  key={candidate.candidateId}
                                  className={`flex items-center gap-3 px-3 py-3 sm:gap-4 sm:px-4 ${
                                    isSelected ? "bg-[#fff7e0]" : "bg-[#f7f5ef]"
                                  }`}
                                >
                                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#bfb6a3] bg-white text-sm font-bold text-[#06284d]">
                                    {index + 1}
                                  </span>

                                  <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-[#06284d]">
                                      {candidate.name}
                                    </p>
                                    {candidate.statement && (
                                      <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-gray-600">
                                        {candidate.statement}
                                      </p>
                                    )}
                                  </div>

                                  <span
                                    aria-hidden="true"
                                    className={`h-4 w-4 shrink-0 rounded-full border transition ${
                                      isSelected
                                        ? "border-red-700 bg-red-600 shadow-[0_0_10px_3px_rgba(220,38,38,0.55)]"
                                        : "border-gray-500 bg-gray-700"
                                    }`}
                                  />

                                  <button
                                    type="button"
                                    aria-pressed={isSelected}
                                    aria-label={`Vote for ${candidate.name} as ${categoryName}`}
                                    onClick={() => {
                                      playSelectTick();
                                      setSelectedCandidates((prev) => ({
                                        ...prev,
                                        [categoryId]: candidate.candidateId,
                                      }));
                                    }}
                                    className="h-10 w-20 shrink-0 rounded-full border-b-4 border-[#14306e] bg-[#1d4ed8] text-xs font-bold uppercase tracking-wider text-white shadow transition hover:bg-[#1e44c0] active:translate-y-0.5 active:border-b-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#f59e0b]/60"
                                  >
                                    {isSelected ? "Chosen" : "Vote"}
                                  </button>
                                </li>
                              );
                            })}
                          </ol>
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

        <footer className="mt-6 border-t border-[#e5dccb] pt-4 text-center">
          <p className="text-xs text-gray-500">
            Secure Classroom Election Portal
          </p>

          {/* Teacher controls: hidden while a student is voting. */}
          {!studentSession && (
            <div className="mt-3 flex justify-center gap-4">
              {!isFullscreen && document.fullscreenEnabled && (
                <button
                  type="button"
                  onClick={enterFullscreen}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#06284d] hover:underline"
                >
                  <FiMaximize className="h-3.5 w-3.5" />
                  Full screen
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowExit(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#06284d] hover:underline"
              >
                <FiLock className="h-3.5 w-3.5" />
                Exit kiosk
              </button>
            </div>
          )}
        </footer>
      </section>

      <ExitKioskModal
        open={showExit}
        onCancel={() => setShowExit(false)}
        onConfirmed={handleExitConfirmed}
      />
    </main>
  );
}
export default KioskPortal;
