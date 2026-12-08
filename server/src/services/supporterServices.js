import SupporterInvitation from "../models/SupporterInvitation.js";
import Candidate from "../models/Candidate.js";
import Student from "../models/Student.js";
import Election from "../models/Election.js";

const inviteSupporterService = async ({
  candidateId,
  studentId,
  supporterStudentId,
}) => {
  if (!candidateId) {
    throw new Error("Candidate ID is required.");
  }
  if (!studentId) {
    throw new Error("Student authentication is required.");
  }

  if (!supporterStudentId) {
    throw new Error("Supporter student ID is required.");
  }

  const candidate = await Candidate.findById(candidateId);
  if (!candidate) {
    throw new Error("Candidate not found.");
  }

  if (candidate.studentId.toString() !== studentId.toString()) {
    const error = new Error(
      "You can only invite supporters for your own candidacy.",
    );
    error.statusCode = 403;
    throw error;
  }

  if (candidate.status !== "collecting_supporters") {
    throw new Error(
      "Supporters can only be invited while collecting supporters.",
    );
  }

  const election = await Election.findById(candidate.electionId);
  if (!election) {
    throw new Error("Election not found.");
  }
  const supporterStudent = await Student.findById(supporterStudentId);
  if (!supporterStudent) {
    throw new Error("Supporter student not found.");
  }

  if (candidate.studentId.toString() === supporterStudentId.toString()) {
    throw new Error("You cannot invite yourself as a supporter.");
  }
  const supporterCandidate = await Candidate.findOne({
    electionId: candidate.electionId,
    studentId: supporterStudentId,
    status: {
      $nin: ["rejected", "withdrawn"],
    },
  });

  if (supporterCandidate) {
    const error = new Error(
      "Candidates cannot be supporters in this election.",
    );
    error.statusCode = 403;
    throw error;
  }

  const acceptedSupporters = await SupporterInvitation.countDocuments({
    candidateId,
    status: "Accepted",
  });

  const requiredSupporters = election.requiredSupporterCount ?? 2;
  if (acceptedSupporters >= requiredSupporters) {
    const error = new Error(
      "Required number of supporters has already been reached.",
    );
    error.statusCode = 403;
    throw error;
  }

  const existingInvitation = await SupporterInvitation.findOne({
    candidateId,
    supporterStudentId,
  });
  if (existingInvitation) {
    const error = new Error(
      "This student has already been invited as a supporter.",
    );
    error.statusCode = 409;
    throw error;
  }

  const invitation = await SupporterInvitation.create({
    candidateId,
    electionId: candidate.electionId,
    supporterStudentId,
    status: "Pending",
  });
  return {
    invitationId: invitation._id,
    candidateId: invitation.candidateId,
    electionId: invitation.electionId,
    supporterStudentId: invitation.supporterStudentId,
    status: invitation.status,
  };
};

const getMySupporterInvitationsService = async ({ studentId }) => {
  const invitations = await SupporterInvitation.find({
    supporterStudentId: studentId,
  })
    .populate({
      path: "candidateId",
      select: "studentId electionId categoryId statement status",
      populate: [
        {
          path: "studentId",
          select: "name email rollNo",
        },
        {
          path: "categoryId",
          select: "name",
        },
      ],
    })
    .populate("electionId", "title className academicYear")
    .sort({ createdAt: -1 });

  return invitations;
};

const respondToSupporterInvitationService = async ({
  invitationId,
  studentId,
  status,
}) => {
  if (!invitationId) {
    throw new Error("Invitation ID is required.");
  }

  if (!studentId) {
    throw new Error("Student authentication is required.");
  }

  if (!status) {
    throw new Error("Invitation status is required.");
  }

  let invitationStatus;

  if (status === "ACCEPTED") {
    invitationStatus = "Accepted";
  } else if (status === "REJECTED") {
    invitationStatus = "Declined";
  } else {
    throw new Error("Invalid invitation status. Use ACCEPTED or REJECTED.");
  }

  const invitation = await SupporterInvitation.findById(invitationId);

  if (!invitation) {
    throw new Error("Supporter invitation not found.");
  }

  if (invitation.supporterStudentId.toString() !== studentId.toString()) {
    const error = new Error(
      "You can only respond to your own supporter invitations.",
    );
    error.statusCode = 403;
    throw error;
  }

  if (invitation.status !== "Pending") {
    throw new Error("This supporter invitation has already been responded to.");
  }

  if (invitationStatus === "Accepted") {
    const acceptedSupporters = await SupporterInvitation.countDocuments({
      candidateId: invitation.candidateId,
      status: "Accepted",
    });

    const election = await Election.findById(invitation.electionId);

    if (!election) {
      throw new Error("Election not found.");
    }

    const supporterCandidate = await Candidate.findOne({
      electionId: invitation.electionId,
      studentId: invitation.supporterStudentId,
      status: {
        $nin: ["rejected", "withdrawn"],
      },
    });

    if (supporterCandidate) {
      const error = new Error(
        "Candidates cannot be supporters in this election.",
      );
      error.statusCode = 403;
      throw error;
    }

    const requiredSupporters = election.requiredSupporterCount ?? 2;

    if (acceptedSupporters >= requiredSupporters) {
      const error = new Error(
        "The required number of supporters has already been reached.",
      );
      error.statusCode = 403;
      throw error;
    }
  }

  invitation.status = invitationStatus;
  await invitation.save();

  return {
    invitationId: invitation._id,
    candidateId: invitation.candidateId,
    electionId: invitation.electionId,
    supporterStudentId: invitation.supporterStudentId,
    status: invitation.status,
  };
};

const getCandidateSupportersService = async ({
  candidateId,
  studentId,
  role,
}) => {
  if (!candidateId) {
    throw new Error("Candidate ID is required.");
  }
  const candidate = await Candidate.findById(candidateId);
  if (!candidate) {
    throw new Error("Candidate not found.");
  }

  if (
    role === "Student" &&
    candidate.studentId.toString() !== studentId.toString()
  ) {
    const error = new Error(
      "You can only view supporters for your own candidacy.",
    );
    error.statusCode = 403;
    throw error;
  }
  const election = await Election.findById(candidate.electionId);
  if (!election) {
    throw new Error("Election not found.");
  }
  const invitations = await SupporterInvitation.find({ candidateId })
    .populate("supporterStudentId", "name email rollNo attendancePercentage")
    .sort({ createdAt: -1 });
  const acceptedSupporters = invitations.filter(
    (invitation) => invitation.status === "Accepted",
  );
  return {
    requiredSupporters: election.requiredSupporterCount ?? 2,
    acceptedSupporters: acceptedSupporters.length,
    supporters: invitations,
  };
};

export {
  inviteSupporterService,
  getMySupporterInvitationsService,
  respondToSupporterInvitationService,
  getCandidateSupportersService,
};
