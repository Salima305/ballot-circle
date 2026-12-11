import { FaTrophy, FaVoteYea } from "react-icons/fa";

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// Works with both result shapes:
// - teacher: { candidates: [...with voteCount], winner, isTie }
// - student: { winnerName, isTie, hasCandidates } (no counts)
const describePost = (post) => {
  const candidates = post.candidates ?? [];
  const hasCandidates = post.hasCandidates ?? candidates.length > 0;
  const winnerName = post.winnerName ?? post.winner?.name ?? null;
  const totalVotes = candidates.reduce((sum, c) => sum + c.voteCount, 0);
  return { candidates, hasCandidates, winnerName, totalVotes };
};

// The official "declaration of results" notice. Teachers see vote counts
// (showCounts); students see the winners only.
function ResultsNotice({
  election,
  posts,
  showCounts = false,
  ballotsCast,
  eligibleVoters,
}) {
  const declaredAt = election?.resultsPublishedAt;
  const turnout =
    eligibleVoters > 0
      ? Math.round((ballotsCast / eligibleVoters) * 100)
      : null;

  return (
    <article className="rounded-2xl border border-[#d8cdb6] bg-[#fffdf8] p-3 shadow-sm [-webkit-print-color-adjust:exact] [print-color-adjust:exact] print:border-gray-400 print:shadow-none sm:p-4">
      <div className="rounded-xl border border-[#ebe0c6] px-6 py-8 sm:px-10">
        <header className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#c9a24a] text-[#a37b1c]">
            <FaVoteYea size={20} aria-hidden="true" />
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6d2f]">
            Declaration of Results
          </p>

          <h2 className="mt-2 font-serif text-3xl font-bold text-[#06284d]">
            {election?.title}
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            {election?.className} · {election?.academicYear}
          </p>

          {declaredAt ? (
            <p className="mt-1 text-sm text-gray-600">
              Declared on {formatDate(declaredAt)}
            </p>
          ) : (
            <span className="mt-3 inline-block rounded-full border border-dashed border-[#c9a24a] px-3 py-1 text-xs font-semibold text-[#8a6d2f]">
              Not yet declared · visible only to you
            </span>
          )}
        </header>

        <div className="my-7 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-[#d9c48f]" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#c9a24a]" />
          <span className="h-px flex-1 bg-[#d9c48f]" />
        </div>

        <ol className="divide-y divide-[#efe5cf]">
          {posts.map((post) => {
            const { candidates, hasCandidates, winnerName, totalVotes } =
              describePost(post);

            return (
              <li key={post.categoryId} className="py-6 first:pt-0 last:pb-0">
                <h3 className="text-lg font-bold text-[#06284d]">
                  {post.categoryName}
                </h3>

                {!hasCandidates ? (
                  <p className="mt-2 text-sm italic text-gray-500">
                    No candidates stood for this post.
                  </p>
                ) : winnerName ? (
                  <div className="mt-3 flex items-center gap-4 rounded-xl border border-[#e2c46f] bg-[#fff6db] px-4 py-4 sm:px-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#c9a24a] text-white">
                      <FaTrophy size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#8a5a00]">
                        Winner
                      </p>
                      <p className="truncate font-serif text-2xl font-bold text-[#06284d]">
                        {winnerName}
                      </p>
                      <p className="text-sm text-gray-700">
                        Elected as {post.categoryName}
                      </p>
                    </div>
                  </div>
                ) : post.isTie ? (
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="rounded-full border border-[#c9a24a] px-3 py-1 text-xs font-semibold text-[#8a6d2f]">
                      Tie
                    </span>
                    {!showCounts && (
                      <p className="text-sm text-gray-600">
                        Your teacher will decide the result.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-sm italic text-gray-500">
                    No votes were cast for this post.
                  </p>
                )}

                {showCounts && candidates.length > 0 && (
                  <ul className="mt-4 space-y-3">
                    {candidates.map((candidate) => {
                      const share =
                        totalVotes > 0
                          ? Math.round((candidate.voteCount / totalVotes) * 100)
                          : 0;
                      const isWinner = candidate.name === winnerName;

                      return (
                        <li key={candidate.candidateId}>
                          <div className="flex items-center justify-between gap-4 text-sm">
                            <span
                              className={
                                isWinner
                                  ? "font-semibold text-[#06284d]"
                                  : "text-gray-700"
                              }
                            >
                              {candidate.name}
                            </span>
                            <span className="shrink-0 tabular-nums text-gray-600">
                              {candidate.voteCount} of {totalVotes} · {share}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 rounded-full bg-[#efe8da]">
                            <div
                              className={`h-1.5 rounded-full ${
                                isWinner ? "bg-[#c9a24a]" : "bg-[#06284d]/70"
                              }`}
                              style={{ width: `${share}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>

        {showCounts && ballotsCast !== undefined && (
          <footer className="mt-8 border-t border-[#efe5cf] pt-5 text-center text-sm text-gray-600">
            Ballots cast:{" "}
            <strong className="text-[#06284d]">{ballotsCast}</strong>
            {eligibleVoters > 0 && (
              <>
                {" "}
                · Eligible voters:{" "}
                <strong className="text-[#06284d]">{eligibleVoters}</strong> ·
                Turnout: <strong className="text-[#06284d]">{turnout}%</strong>
              </>
            )}
          </footer>
        )}
      </div>
    </article>
  );
}

export default ResultsNotice;
