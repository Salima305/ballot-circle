import {
  getActiveElectionsService,
  getApprovedCandidatesService,
  getMyVotingStatusService,
  getElectionResultsService,
  publishResultsService,
  getPublishedResultsService,
  castVoteService,
  castBallotService,
} from "../services/votingServices.js";
import { endKioskSessionService } from "../services/authServices.js";

// MongoDB error code 11000 = "duplicate key": the unique index on
// { voterId, electionId, categoryId } refused a second vote.
// Turn it into a clear 409 instead of the raw database message.
const DUPLICATE_KEY_ERROR = 11000;

const sendVoteError = (res, error) => {
  if (error.code === DUPLICATE_KEY_ERROR) {
    return res.status(409).json({
      success: false,
      message: "You have already voted in this election.",
      data: null,
    });
  }

  return res.status(error.statusCode || 400).json({
    success: false,
    message: error.message,
    data: null,
  });
};

const castVote = async (req, res) => {
  try {
    const { candidateId, categoryId } = req.body;
    const { electionId } = req.params;
    const vote = await castVoteService({
      electionId,
      categoryId,
      candidateId,
      voterId: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: "Vote casted successfully.",
      data: vote,
    });
  } catch (error) {
    return sendVoteError(res, error);
  }
};

const castBallot = async (req, res) => {
  try {
    const { electionId } = req.params;
    const { selections } = req.body;

    const votes = await castBallotService({
      electionId,
      voterId: req.user.id,
      selections,
    });

    // Ballot done: end the kiosk session so its token can't be reused.
    await endKioskSessionService({
      studentId: req.user.id,
      kioskSessionId: req.user.kioskSessionId,
    });

    return res.status(201).json({
      success: true,
      message: "Ballot submitted successfully.",
      data: votes,
    });
  } catch (error) {
    return sendVoteError(res, error);
  }
};

const getActiveElections = async (req, res) => {
  try {
    const elections = await getActiveElectionsService();
    return res.status(200).json({
      success: true,
      message: "Active elections retrieved successfully.",
      data: elections,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getApprovedCandidates = async (req, res) => {
  try {
    const { electionId } = req.params;
    const candidates = await getApprovedCandidatesService({ electionId });
    return res.status(200).json({
      success: true,
      message: "Approved candidates retrieved successfully.",
      data: candidates,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getMyVotingStatus = async (req, res) => {
  try {
    const { electionId } = req.params;
    const result = await getMyVotingStatusService({
      electionId,
      voterId: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: "Voting status retrieved successsfully",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const getElectionResults = async (req, res) => {
  try {
    const { electionId } = req.params;
    const results = await getElectionResultsService({ electionId });
    return res.status(200).json({
      success: true,
      message: "Election results retrieved successfully.",
      data: results,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};
const publishResults = async (req, res) => {
  try {
    const { electionId } = req.params;
    const data = await publishResultsService({
      electionId,
      teacherId: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: "Results published to students.",
      data,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getPublishedResults = async (req, res) => {
  try {
    const { electionId } = req.params;
    const data = await getPublishedResultsService({ electionId });
    return res.status(200).json({
      success: true,
      message: "Published results retrieved successfully.",
      data,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

export {
  publishResults,
  getPublishedResults,
  castVote,
  getActiveElections,
  getApprovedCandidates,
  getMyVotingStatus,
  getElectionResults,
  castBallot,
};
