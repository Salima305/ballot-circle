import {
  applyForCandidate,
  getMyCandidacy,
  getCandidatesForElection,
  submitCandidacy,
  updateCandidateStatus,
  getCandidatesForReviewService,
  withdrawCandidacy,
} from "../services/candidateServices.js";

const applyCandidate = async (req, res) => {
  try {
    const { electionId, categoryId } = req.params;
    const { statement } = req.body;
    const result = await applyForCandidate({
      electionId,
      studentId: req.user.id,
      statement,
      categoryId,
    });
    return res.status(201).json({
      success: true,
      message: "Candidate application submitted successfully.",
      data: result,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getMyCandidate = async (req, res) => {
  try {
    const result = await getMyCandidacy({
      studentId: req.user.id,
      electionId: req.params.electionId,
    });
    return res.status(200).json({
      success: true,
      message: "Candidacy fetched successfully.",
      data: result,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getElectionCandidates = async (req, res) => {
  try {
    const { electionId } = req.params;
    const teacherId = req.user.id;
    const result = await getCandidatesForElection({ electionId, teacherId });
    return res.status(200).json({
      success: true,
      message: "Candidates fetched successfully.",
      data: result,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const submitCandidate = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await submitCandidacy({
      candidateId: id,
      studentId: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: "Candidacy submitted for teacher review.",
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

const updateCandidateStatusController = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;
    const teacherId = req.user.id;
    const result = await updateCandidateStatus({
      candidateId: id,
      status,
      reason,
      teacherId,
    });
    return res.status(200).json({
      success: true,
      message: "Candidate status updated successfully.",
      data: result,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getCandidatesForReview = async (req, res) => {
  try {
    const { electionId } = req.params;
    const teacherId = req.user.id;
    const result = await getCandidatesForReviewService({
      electionId,
      teacherId,
    });

    return res.status(200).json({
      success: true,
      message: "Candidates awaiting review fetched successfully.",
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

const withdrawCandidate = async (req, res) => {
  try {
    const result = await withdrawCandidacy({
      candidateId: req.params.id,
      studentId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Candidacy withdrawn successfully.",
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

export {
  applyCandidate,
  getMyCandidate,
  getElectionCandidates,
  submitCandidate,
  updateCandidateStatusController,
  getCandidatesForReview,
  withdrawCandidate,
};
