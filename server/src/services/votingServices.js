import Candidate from "../models/Candidate.js";
import Election from "../models/Election.js";
import Student from "../models/Student.js";
import Vote from "../models/Vote.js";
import ElectionCategory from "../models/ElectionCategory.js";
import Announcement from "../models/Announcement.js";
import mongoose from "mongoose";

const castVoteService = async ({
  electionId,
  voterId,
  candidateId,
  categoryId,
}) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }
  if (!voterId) {
    throw new Error("Student authentication is required.");
  }

  if (!candidateId) {
    throw new Error("Candidate ID is required.");
  }
  if (!categoryId) {
    throw new Error("Category ID is required.");
  }

  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found.");
  }
  if (election.status !== "voting_open") {
    const error = new Error("Voting is not currently open.");
    error.statusCode = 403;
    throw error;
  }
  const category = await ElectionCategory.findOne({
    _id: categoryId,
    electionId,
    isActive: true,
  });

  if (!category) {
    const error = new Error("Election category not found or is not active.");
    error.statusCode = 400;
    throw error;
  }
  const now = new Date();

  if (now < election.votingStart || now > election.votingEnd) {
    const error = new Error("Voting is not currently open.");
    error.statusCode = 403;
    throw error;
  }

  const voter = await Student.findById(voterId);
  if (!voter) {
    throw new Error("Student not found.");
  }
  if (voter.status !== "active") {
    const error = new Error("Only active students can vote.");
    error.statusCode = 403;
    throw error;
  }

  const minimumAttendance =
    election.eligibilityPolicy?.minAttendancePercentage ?? 80;

  if (
    typeof voter.attendancePercentage !== "number" ||
    voter.attendancePercentage < minimumAttendance
  ) {
    const error = new Error(
      `Your attendance must be at least ${minimumAttendance}% to vote.`,
    );
    error.statusCode = 403;
    throw error;
  }

  const candidate = await Candidate.findOne({
    _id: candidateId,
    electionId,
    categoryId,
    status: "approved",
  });

  if (!candidate) {
    const error = new Error(
      "Candidate is not eligible for this election category.",
    );
    error.statusCode = 400;
    throw error;
  }

  const existingVote = await Vote.findOne({
    voterId,
    electionId,
    categoryId,
  });
  if (existingVote) {
    const error = new Error("You have already voted in this election post.");
    error.statusCode = 409;
    throw error;
  }

  const vote = await Vote.create({
    voterId,
    candidateId,
    electionId,
    categoryId,
  });
  return {
    voteId: vote._id,
    voterId: vote.voterId,
    candidateId: vote.candidateId,
    electionId: vote.electionId,
    categoryId: vote.categoryId,
  };
};

const castBallotService = async ({ electionId, voterId, selections }) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }

  if (!voterId) {
    throw new Error("Student authentication is required.");
  }

  if (!Array.isArray(selections) || selections.length === 0) {
    throw new Error("Please select candidates for the ballot.");
  }
  const session = await mongoose.startSession();
  try {
    let savedVotes = [];
    await session.withTransaction(async () => {
      const election = await Election.findById(electionId).session(session);
      if (!election) {
        throw new Error("Election not found.");
      }

      const now = new Date();

      if (
        election.status !== "voting_open" ||
        now < election.votingStart ||
        now > election.votingEnd
      ) {
        const error = new Error("Voting is not currently open.");
        error.statusCode = 403;
        throw error;
      }

      const voter = await Student.findById(voterId).session(session);
      if (!voter) {
        throw new Error("Student not found.");
      }

      if (voter.status !== "active") {
        const error = new Error("Only active students can vote.");
        error.statusCode = 403;
        throw error;
      }

      const minimumAttendance =
        election.eligibilityPolicy?.minAttendancePercentage ?? 80;

      if (
        typeof voter.attendancePercentage !== "number" ||
        voter.attendancePercentage < minimumAttendance
      ) {
        const error = new Error(
          `Your attendance must be at least ${minimumAttendance}% to vote.`,
        );
        error.statusCode = 403;
        throw error;
      }

      const categoryIds = selections.map((item) => String(item.categoryId));
      if (selections.some((item) => !item.categoryId || !item.candidateId)) {
        throw new Error(
          "Every selection must include a category and candidate.",
        );
      }
      if (new Set(categoryIds).size !== categoryIds.length) {
        throw new Error("Only one candidate can be selected per category.");
      }
      // Only categories that have at least one approved candidate are on the
      // ballot. This matches the kiosk, which builds its list from approved
      // candidates, so an empty category can never block voting.
      const categoryIdsWithCandidates = await Candidate.distinct("categoryId", {
        electionId,
        status: "approved",
      }).session(session);

      const categories = await ElectionCategory.find({
        electionId,
        isActive: true,
        _id: { $in: categoryIdsWithCandidates },
      }).session(session);

      if (categories.length !== selections.length) {
        throw new Error(
          "You must select one candidate for every post on the ballot.",
        );
      }

      const selectedCategoryIds = new Set(categoryIds);

      if (
        categories.some(
          (category) => !selectedCategoryIds.has(String(category._id)),
        )
      ) {
        throw new Error(
          "You must select one candidate for every post on the ballot.",
        );
      }
      if (
        new Set(selections.map((item) => String(item.candidateId))).size !==
        selections.length
      ) {
        throw new Error("You cannot select the same candidate more than once.");
      }
      const candidateIds = selections.map((item) => item.candidateId);
      const candidates = await Candidate.find({
        _id: { $in: candidateIds },
        electionId,
        status: "approved",
      }).session(session);
      if (candidates.length !== selections.length) {
        throw new Error("One or more selected candidates are not approved.");
      }
      const candidateById = new Map(
        candidates.map((candidate) => [String(candidate._id), candidate]),
      );
      for (const selection of selections) {
        const candidate = candidateById.get(String(selection.candidateId));
        if (
          !candidate ||
          String(candidate.categoryId) !== String(selection.categoryId)
        ) {
          throw new Error(
            "A selected candidate does not belong to the selected category.",
          );
        }
      }
      const existingVotes = await Vote.find({
        voterId,
        electionId,
        categoryId: { $in: categoryIds },
      }).session(session);
      if (existingVotes.length > 0) {
        const error = new Error(
          "You have already voted in one or more selected categories.",
        );
        error.statusCode = 409;
        throw error;
      }
      const voteDocuments = selections.map((selection) => ({
        voterId,
        electionId,
        categoryId: selection.categoryId,
        candidateId: selection.candidateId,
      }));
      savedVotes = await Vote.insertMany(voteDocuments, {
        session,
        ordered: true,
      });
    });
    return savedVotes.map((vote) => ({
      voteId: vote._id,
      voterId: vote.voterId,
      electionId: vote.electionId,
      categoryId: vote.categoryId,
      candidateId: vote.candidateId,
    }));
  } finally {
    await session.endSession();
  }
};

const getActiveElectionsService = async () => {
  const now = new Date();

  const elections = await Election.find({
    status: "voting_open",
    votingStart: { $lte: now },
    votingEnd: { $gte: now },
  }).sort({ votingEnd: 1 });

  return elections;
};

const getApprovedCandidatesService = async ({ electionId }) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }
  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }
  const candidates = await Candidate.find({
    electionId,
    status: "approved",
  })
    .populate("studentId", "name")
    .populate("categoryId", "name")
    .sort({ createdAt: 1 });
  return candidates.map((candidate) => ({
    candidateId: candidate._id,
    categoryId: candidate.categoryId?._id,
    categoryName: candidate.categoryId?.name ?? "Uncategorized",
    studentId: candidate.studentId._id,
    name: candidate.studentId.name,
    statement: candidate.statement,
  }));
};

const getMyVotingStatusService = async ({ electionId, voterId }) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }

  if (!voterId) {
    throw new Error("Student authentication is required.");
  }

  const votes = await Vote.find({
    electionId,
    voterId,
  }).select("categoryId candidateId");

  return {
    hasVoted: votes.length > 0,
    votes,
  };
};

const getElectionResultsService = async ({ electionId }) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }

  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found.");
  }

  if (!areResultsAvailable(election)) {
    const error = new Error("Election results are not available yet.");
    error.statusCode = 403;
    throw error;
  }

  const [posts, voterIds, eligibleVoters] = await Promise.all([
    buildElectionResults(election),
    Vote.distinct("voterId", { electionId: election._id }),
    // Use the count saved when voting closed. Older elections closed before
    // this was saved fall back to today's count.
    election.eligibleVoterCount ?? countEligibleVoters(election),
  ]);

  // Teacher view: every post with vote counts, plus turnout.
  return {
    posts,
    ballotsCast: voterIds.length,
    eligibleVoters,
    resultsPublishedAt: election.resultsPublishedAt,
  };
};

// Students allowed to vote in this election: active, with enough attendance.
const countEligibleVoters = (election) =>
  Student.countDocuments({
    status: "active",
    attendancePercentage: {
      $gte: election.eligibilityPolicy?.minAttendancePercentage ?? 0,
    },
  });

// Results can be read once voting is over: either the teacher closed it,
// or the scheduled voting end has passed.
const areResultsAvailable = (election) =>
  election.status === "closed" || new Date() > election.votingEnd;

// Counts the votes for every active post and works out the winner or a tie.
const buildElectionResults = async (election) => {
  const electionId = election._id;

  const categories = await ElectionCategory.find({
    electionId,
    isActive: true,
  }).sort({ displayOrder: 1 });

  const candidates = await Candidate.find({
    electionId,
    status: "approved",
  }).populate("studentId", "name");

  const voteCounts = await Vote.aggregate([
    {
      $match: {
        electionId: election._id,
      },
    },
    {
      $group: {
        _id: {
          categoryId: "$categoryId",
          candidateId: "$candidateId",
        },
        voteCount: { $sum: 1 },
      },
    },
  ]);

  const voteCountMap = new Map(
    voteCounts.map((vote) => [
      `${vote._id.categoryId.toString()}-${vote._id.candidateId.toString()}`,
      vote.voteCount,
    ]),
  );

  const results = categories.map((category) => {
    const categoryCandidates = candidates
      .filter(
        (candidate) =>
          candidate.categoryId.toString() === category._id.toString(),
      )
      .map((candidate) => ({
        candidateId: candidate._id,
        studentId: candidate.studentId._id,
        name: candidate.studentId.name,
        statement: candidate.statement,
        voteCount:
          voteCountMap.get(
            `${category._id.toString()}-${candidate._id.toString()}`,
          ) || 0,
      }));
    categoryCandidates.sort((a, b) => b.voteCount - a.voteCount);
    categoryCandidates.sort((a, b) => b.voteCount - a.voteCount);

    const highestVoteCount = categoryCandidates[0]?.voteCount ?? 0;

    const winners =
      highestVoteCount > 0
        ? categoryCandidates.filter(
            (candidate) => candidate.voteCount === highestVoteCount,
          )
        : [];

    const winner = winners.length === 1 ? winners[0] : null;

    const isTie = winners.length > 1;
    return {
      categoryId: category._id,
      categoryName: category.name,
      candidates: categoryCandidates,
      winner,
      isTie: winners.length > 1,
    };
  });

  return results;
};

// Teacher: make the results visible to students and post an announcement.
const publishResultsService = async ({ electionId, teacherId }) => {
  const election = await Election.findById(electionId);

  if (!election) {
    const error = new Error("Election not found.");
    error.statusCode = 404;
    throw error;
  }

  if (election.createdBy.toString() !== teacherId.toString()) {
    const error = new Error("You are not allowed to publish these results.");
    error.statusCode = 403;
    throw error;
  }

  if (election.status !== "closed") {
    const error = new Error(
      "Results can only be published after voting is closed.",
    );
    error.statusCode = 400;
    throw error;
  }

  if (election.resultsPublishedAt) {
    const error = new Error("Results have already been published.");
    error.statusCode = 409;
    throw error;
  }

  // Nothing to declare if nobody voted (e.g. voting was never opened).
  const ballotCount = await Vote.countDocuments({ electionId: election._id });
  if (ballotCount === 0) {
    const error = new Error(
      "No ballots were cast in this election, so there are no results to publish.",
    );
    error.statusCode = 400;
    throw error;
  }

  election.resultsPublishedAt = new Date();
  await election.save();

  await Announcement.create({
    electionId: election._id,
    title: "Results are out",
    message: `The results for ${election.title} have been published. Open the election to see the winners.`,
    status: "active",
    createdBy: teacherId,
  });

  return { resultsPublishedAt: election.resultsPublishedAt };
};

// Student: winners only (no vote counts), and only after the teacher publishes.
const getPublishedResultsService = async ({ electionId }) => {
  const election = await Election.findById(electionId);

  if (!election) {
    const error = new Error("Election not found.");
    error.statusCode = 404;
    throw error;
  }

  if (!election.resultsPublishedAt) {
    const error = new Error("Results have not been published yet.");
    error.statusCode = 403;
    throw error;
  }

  const results = await buildElectionResults(election);

  return {
    resultsPublishedAt: election.resultsPublishedAt,
    posts: results.map((post) => ({
      categoryId: post.categoryId,
      categoryName: post.categoryName,
      hasCandidates: post.candidates.length > 0,
      isTie: post.isTie,
      winnerName: post.winner?.name ?? null,
      winnerCandidateId: post.winner?.candidateId ?? null,
    })),
  };
};

export {
  castVoteService,
  castBallotService,
  getActiveElectionsService,
  getApprovedCandidatesService,
  getMyVotingStatusService,
  getElectionResultsService,
  publishResultsService,
  getPublishedResultsService,
  countEligibleVoters,
};
