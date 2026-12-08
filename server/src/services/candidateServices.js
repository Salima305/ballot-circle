import Candidate from "../models/Candidate.js";
import Election from "../models/Election.js";
import SupporterInvitation from "../models/SupporterInvitation.js";
import Student from "../models/Student.js";
import ElectionCategory from "../models/ElectionCategory.js";

const applyForCandidate = async ({
  electionId,
  studentId,
  statement,
  categoryId,
}) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }

  if (!categoryId) {
    throw new Error("Election category is required.");
  }
  if (!studentId) {
    throw new Error("Student authentication is required.");
  }

  const election = await Election.findById(electionId);
  const now = new Date();
  if (!election) {
    throw new Error("Election not found.");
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

  if (
    now < election.candidateApplicationStart ||
    now > election.candidateApplicationEnd
  ) {
    const error = new Error("Candidate application period is closed.");
    error.statusCode = 403;
    throw error;
  }
  const student = await Student.findById(studentId);
  if (!student) {
    throw new Error("Student not found.");
  }

  const minimumAttendance =
    election.eligibilityPolicy?.minAttendancePercentage ?? 80;

  if (student.attendancePercentage < minimumAttendance) {
    const error = new Error(
      "You do not meet the minimum attendance requirement for candidacy.",
    );
    error.statusCode = 403;
    throw error;
  }
  const existingCandidate = await Candidate.findOne({
    electionId,
    studentId,
  });
  if (existingCandidate) {
    const error = new Error("You have already applied for this election.");
    error.statusCode = 409;
    throw error;
  }
  const candidate = await Candidate.create({
    electionId,
    categoryId,
    studentId,
    statement: statement?.trim() || "",
    status: "collecting_supporters",
  });
  return {
    candidateId: candidate._id,
    electionId: candidate.electionId,
    categoryId: candidate.categoryId,
    studentId: candidate.studentId,
    status: candidate.status,
  };
};

const getMyCandidacy = async ({ studentId, electionId }) => {
  if (!studentId) {
    throw new Error("Student authentication is required.");
  }

  const candidate = await Candidate.findOne({
    studentId,
    ...(electionId && { electionId }),
  })
    .sort({ createdAt: -1 })
    .populate("electionId")
    .populate("studentId", "name email rollNo");

  if (!candidate) {
    return null;
  }

  const acceptedSupporters = await SupporterInvitation.countDocuments({
    candidateId: candidate._id,
    status: "Accepted",
  });
  const election = candidate.electionId;
  return {
    candidateId: candidate._id,
    electionId: election?._id,
    studentId: candidate.studentId?._id,
    statement: candidate.statement,
    status: candidate.status,
    rejectionReason: candidate.rejectionReason,
    submittedForReviewAt: candidate.submittedForReviewAt,
    approvedAt: candidate.approvedAt,
    rejectedAt: candidate.rejectedAt,
    acceptedSupporters,
    requiredSupporters: election?.requiredSupporterCount ?? 2,
    categoryId: candidate.categoryId,
  };
};

const getCandidatesForElection = async ({ electionId, teacherId }) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }

  const election = await Election.findOne({
    _id: electionId,
    createdBy: teacherId,
  });

  if (!election) {
    const error = new Error(
      "You are not authorized to access candidates for this election.",
    );
    error.statusCode = 403;
    throw error;
  }

  const candidates = await Candidate.find({ electionId })
    .populate("studentId", "name email rollNo attendancePercentage")
    .populate("categoryId", "name description")
    .sort({ createdAt: -1 });
  return candidates;
};

const submitCandidacy = async ({ candidateId, studentId }) => {
  if (!candidateId) {
    throw new Error("Candidate ID is required.");
  }
  if (!studentId) {
    throw new Error("Student authentication is required.");
  }
  const candidate = await Candidate.findById(candidateId);

  if (!candidate) {
    throw new Error("Candidate not found.");
  }
  if (!candidate.categoryId) {
    const error = new Error(
      "Candidate is not assigned to an election category.",
    );
    error.statusCode = 400;
    throw error;
  }
  if (candidate.studentId.toString() !== studentId.toString()) {
    const error = new Error("You can only submit your own candidacy.");
    error.statusCode = 403;
    throw error;
  }
  if (candidate.status !== "collecting_supporters") {
    throw new Error("Candidate is not ready for submission.");
  }
  const election = await Election.findById(candidate.electionId);

  if (!election) {
    throw new Error("Election not found.");
  }

  const acceptedSupporters = await SupporterInvitation.countDocuments({
    candidateId: candidate._id,
    status: "Accepted",
  });
  const requiredSupporters = election.requiredSupporterCount ?? 2;

  if (acceptedSupporters < requiredSupporters) {
    const error = new Error(
      `You must have at least ${requiredSupporters} accepted supporters.`,
    );
    error.statusCode = 403;
    throw error;
  }

  candidate.status = "ready_for_review";
  candidate.submittedForReviewAt = new Date();
  await candidate.save();

  return {
    candidateId: candidate._id,
    status: candidate.status,
  };
};

const updateCandidateStatus = async ({
  candidateId,
  status,
  reason,
  teacherId,
}) => {
  if (!candidateId) {
    throw new Error("Candidate ID is required.");
  }
  if (!status) {
    throw new Error("Candidate status is required.");
  }
  const candidate = await Candidate.findById(candidateId);

  if (!candidate) {
    throw new Error("Candidate not found.");
  }
  if (!candidate.categoryId) {
    const error = new Error(
      "Candidate is not assigned to an election category.",
    );
    error.statusCode = 400;
    throw error;
  }
  if (candidate.status !== "ready_for_review") {
    throw new Error(
      "Only candidates submitted for review can be approved or rejected.",
    );
  }

  if (status === "APPROVED") {
    candidate.status = "approved";
    candidate.approvedAt = new Date();
    candidate.rejectionReason = undefined;
    candidate.rejectedAt = null;
  } else if (status === "REJECTED") {
    if (!reason?.trim()) {
      throw new Error("Rejection reason is required.");
    }
    candidate.status = "rejected";
    candidate.rejectionReason = reason.trim();
    candidate.rejectedAt = new Date();
  } else {
    throw new Error("Invalid candidate status.");
  }
  await candidate.save();
  return {
    candidateId: candidate._id,
    status: candidate.status,
    reason: candidate.rejectionReason || null,
  };
};

const getCandidatesForReviewService = async ({ electionId, teacherId }) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }

  const election = await Election.findOne({
    _id: electionId,
    createdBy: teacherId,
  });

  if (!election) {
    const error = new Error(
      "You are not authorized to review candidates for this election.",
    );
    error.statusCode = 403;
    throw error;
  }

  const candidates = await Candidate.find({
    electionId,
    status: "ready_for_review",
  })
    .populate("studentId", "name email rollNo attendancePercentage")
    .populate("categoryId", "name description")
    .sort({ submittedForReviewAt: 1 });

  return candidates;
};

const withdrawCandidacy = async ({ candidateId, studentId }) => {
  if (!candidateId) {
    const error = new Error("Candidate ID is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!studentId) {
    const error = new Error("Student authentication is required.");
    error.statusCode = 401;
    throw error;
  }

  const candidate = await Candidate.findById(candidateId);

  if (!candidate) {
    const error = new Error("Candidacy not found.");
    error.statusCode = 404;
    throw error;
  }

  if (candidate.studentId.toString() !== studentId.toString()) {
    const error = new Error("You can only withdraw your own candidacy.");
    error.statusCode = 403;
    throw error;
  }

  if (candidate.status !== "collecting_supporters") {
    const error = new Error(
      "A candidacy can only be withdrawn while collecting supporters.",
    );
    error.statusCode = 409;
    throw error;
  }

  candidate.status = "withdrawn";
  candidate.withdrawnAt = new Date();
  await candidate.save();

  await SupporterInvitation.updateMany(
    { candidateId: candidate._id, status: "Pending" },
    { $set: { status: "Cancelled" } },
  );

  return {
    candidateId: candidate._id,
    status: candidate.status,
    withdrawnAt: candidate.withdrawnAt,
  };
};

export {
  applyForCandidate,
  getMyCandidacy,
  getCandidatesForElection,
  submitCandidacy,
  updateCandidateStatus,
  getCandidatesForReviewService,
  withdrawCandidacy,
};
