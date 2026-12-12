import Election from "../models/Election.js";
import Candidate from "../models/Candidate.js";
import ElectionCategory from "../models/ElectionCategory.js";
import Announcement from "../models/Announcement.js";
import { closeElectionService } from "./votingServices.js";

const createElectionService = async ({
  title,
  description,
  className,
  academicYear,
  candidateApplicationStart,
  candidateApplicationEnd,
  votingStart,
  votingEnd,
  requiredSupporterCount,
  minAttendancePercentage,
  teacherId,
}) => {
  if (!title || title.trim().length < 2) {
    throw new Error("Election title is required");
  }

  if (!className || className.trim() === "") {
    throw new Error("Class name is required");
  }

  if (!academicYear || academicYear.trim() === "") {
    throw new Error("Academic year is required");
  }

  if (!candidateApplicationStart) {
    throw new Error("Candidate application start date is required");
  }

  if (!candidateApplicationEnd) {
    throw new Error("Candidate application end date is required");
  }

  if (!votingStart) {
    throw new Error("Voting start date is required");
  }

  if (!votingEnd) {
    throw new Error("Voting end date is required");
  }

  if (!teacherId) {
    throw new Error("Teacher authentication is required");
  }

  const applicationStart = new Date(candidateApplicationStart);
  const applicationEnd = new Date(candidateApplicationEnd);
  const voteStart = new Date(votingStart);
  const voteEnd = new Date(votingEnd);

  if (
    Number.isNaN(applicationStart.getTime()) ||
    Number.isNaN(applicationEnd.getTime()) ||
    Number.isNaN(voteStart.getTime()) ||
    Number.isNaN(voteEnd.getTime())
  ) {
    throw new Error("Invalid election dates");
  }

  if (applicationStart >= applicationEnd) {
    throw new Error(
      "Candidate application start must be before application end",
    );
  }

  if (voteStart >= voteEnd) {
    throw new Error("Voting start must be before voting end");
  }
  if (applicationEnd > voteStart) {
    throw new Error(
      "Candidate application period must end before voting starts",
    );
  }
  const existingElection = await Election.findOne({
    title: title.trim(),
    className: className.trim(),
    academicYear: academicYear.trim(),
    candidateApplicationStart: applicationStart,
    candidateApplicationEnd: applicationEnd,
    votingStart: voteStart,
    votingEnd: voteEnd,
    createdBy: teacherId,
  });

  if (existingElection) {
    throw new Error("An election with the same details already exists.");
  }

  const election = await Election.create({
    title: title.trim(),
    description: description?.trim() || "",
    className: className.trim(),
    academicYear: academicYear.trim(),
    createdBy: teacherId,
    candidateApplicationStart: applicationStart,
    candidateApplicationEnd: applicationEnd,
    votingStart: voteStart,
    votingEnd: voteEnd,
    status: "draft",
    requiredSupporterCount: requiredSupporterCount ?? 2,
    eligibilityPolicy: {
      minAttendancePercentage: minAttendancePercentage ?? 80,
    },
  });
  return election;
};

const getElectionsService = async ({
  search,
  status,
  teacherId,
  hideDrafts = false,
  page,
  limit,
} = {}) => {
  const filter = {};
  if (teacherId) {
    filter.createdBy = teacherId;
  }

  if (status && status !== "all") {
    filter.status = status;
  }

  // Students never see drafts: nothing has been announced about them yet.
  if (hideDrafts) {
    filter.status =
      filter.status && filter.status !== "draft"
        ? filter.status
        : { $ne: "draft" };
    if (status === "draft") {
      filter.status = "__none__";
    }
  }

  if (search?.trim()) {
    const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { className: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
    ];
  }
  // Without a page number, return the full list (dashboards and dropdowns
  // need every election). With one, return a single page and its details.
  if (page === undefined) {
    return Election.find(filter).sort({ createdAt: -1 });
  }

  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

  const [elections, total] = await Promise.all([
    Election.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Election.countDocuments(filter),
  ]);

  return {
    elections,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

const getElectionByIdService = async (electionId, teacherId) => {
  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }

  if (teacherId && election.createdBy.toString() !== teacherId.toString()) {
    throw new Error("You are not allowed to access this election");
  }

  return election;
};

const updateElectionService = async (electionId, updateData, teacherId) => {
  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }

  if (election.createdBy.toString() !== teacherId.toString()) {
    throw new Error("You are not allowed to update this election");
  }

  if (election.status !== "draft") {
    throw new Error("Only draft elections can be updated");
  }

  const {
    title,
    description,
    className,
    academicYear,
    candidateApplicationStart,
    candidateApplicationEnd,
    votingStart,
    votingEnd,
  } = updateData;

  if (title !== undefined) {
    if (!title.trim()) {
      throw new Error("Election title cannot be empty");
    }
    election.title = title.trim();
  }

  if (description !== undefined) {
    election.description = description.trim();
  }

  if (className !== undefined) {
    election.className = className.trim();
  }

  if (academicYear !== undefined) {
    election.academicYear = academicYear.trim();
  }

  if (candidateApplicationStart !== undefined) {
    election.candidateApplicationStart = new Date(candidateApplicationStart);
  }

  if (candidateApplicationEnd !== undefined) {
    election.candidateApplicationEnd = new Date(candidateApplicationEnd);
  }

  if (votingStart !== undefined) {
    election.votingStart = new Date(votingStart);
  }

  if (votingEnd !== undefined) {
    election.votingEnd = new Date(votingEnd);
  }

  if (election.candidateApplicationStart >= election.candidateApplicationEnd) {
    throw new Error(
      "Candidate application start must be before application end",
    );
  }

  if (election.votingStart >= election.votingEnd) {
    throw new Error("Voting start must be before voting end");
  }

  if (election.candidateApplicationEnd > election.votingStart) {
    throw new Error(
      "Candidate application period must end before voting starts",
    );
  }

  await election.save();
  return election;
};

const setElectionVotingService = async (electionId, teacherId, action) => {
  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }

  if (election.createdBy.toString() !== teacherId.toString()) {
    throw new Error("You are not allowed to control this election");
  }

  const now = new Date();

  if (action === "open") {
    if (now < election.votingStart || now >= election.votingEnd) {
      throw new Error(
        "Voting can only be opened during the scheduled voting period",
      );
    }
    if (election.status !== "review") {
      throw new Error(
        "Voting can only be opened after the election enters the review stage",
      );
    }
    if (election.status === "cancelled") {
      throw new Error("A cancelled election cannot be opened");
    }

    const pendingCandidates = await Candidate.countDocuments({
      electionId: election._id,
      status: "ready_for_review",
    });

    if (pendingCandidates > 0) {
      throw new Error(
        "Please review all pending candidate applications before opening voting.",
      );
    }
    const approvedCandidates = await Candidate.countDocuments({
      electionId: election._id,
      status: "approved",
    });

    if (approvedCandidates === 0) {
      throw new Error(
        "At least one candidate must be approved before opening voting.",
      );
    }
    const approvedCandidatesList = await Candidate.find({
      electionId: election._id,
      status: "approved",
    }).select("categoryId");

    const categoryIds = [
      ...new Set(
        approvedCandidatesList.map((candidate) =>
          candidate.categoryId.toString(),
        ),
      ),
    ];

    const activeCategories = await ElectionCategory.countDocuments({
      electionId: election._id,
      _id: { $in: categoryIds },
      isActive: true,
    });

    if (activeCategories !== categoryIds.length) {
      throw new Error(
        "All approved candidates must belong to active election categories.",
      );
    }
    election.status = "voting_open";
    election.closedAt = null;
    election.closedBy = null;
  } else if (action === "close") {
    if (election.status !== "voting_open" && election.status !== "closed") {
      throw new Error("Only an open election can be closed");
    }

    if (election.status === "closed") {
      throw new Error("Voting is already closed");
    }

    // Shared closing step (snapshot). No email: the teacher closed it.
    const closed = await closeElectionService(election, {
      closedBy: teacherId,
    });
    if (!closed) {
      throw new Error("Voting is already closed");
    }
    return closed;
  } else {
    throw new Error("Action must be 'open' or 'close'");
  }

  await election.save();

  return election;
};

// Delete an election that never started. Only drafts with no candidacies can
// be deleted; their posts and announcements are removed with them.
const deleteElectionService = async (electionId, teacherId) => {
  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found");
  }

  if (election.createdBy.toString() !== teacherId.toString()) {
    throw new Error("You are not allowed to delete this election");
  }

  if (election.status !== "draft") {
    throw new Error("Only draft elections can be deleted");
  }

  const candidacyCount = await Candidate.countDocuments({
    electionId: election._id,
  });
  if (candidacyCount > 0) {
    throw new Error(
      "This election already has candidacies, so it can't be deleted",
    );
  }

  await ElectionCategory.deleteMany({ electionId: election._id });
  await Announcement.deleteMany({ electionId: election._id });
  await Election.deleteOne({ _id: election._id });
};

export {
  deleteElectionService,
  createElectionService,
  getElectionsService,
  getElectionByIdService,
  updateElectionService,
  setElectionVotingService,
};
