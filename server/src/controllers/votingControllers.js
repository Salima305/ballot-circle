import {
  getActiveElectionsService,
  getApprovedCandidatesService,
  getMyVotingStatusService,
  getElectionResultsService,
  castVoteService,
  castBallotService,
} from "../services/votingServices.js";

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
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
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

    return res.status(201).json({
      success: true,
      message: "Ballot submitted successfully.",
      data: votes,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
      data: null,
    });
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
export {
  castVote,
  getActiveElections,
  getApprovedCandidates,
  getMyVotingStatus,
  getElectionResults,
  castBallot,
};
