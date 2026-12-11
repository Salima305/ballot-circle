import {
  createElectionService,
  getElectionsService,
  getElectionByIdService,
  updateElectionService,
  setElectionVotingService,
  deleteElectionService,
} from "../services/electionServices.js";

const createElection = async (req, res) => {
  try {
    const {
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
    } = req.body;

    const teacherId = req.user.id;

    const election = await createElectionService({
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
    });

    return res.status(201).json({
      success: true,
      message: "Election created successfully",
      data: {
        electionId: election._id,
        title: election.title,
        description: election.description,
        className: election.className,
        academicYear: election.academicYear,
        status: election.status,
        candidateApplicationStart: election.candidateApplicationStart,
        candidateApplicationEnd: election.candidateApplicationEnd,
        votingStart: election.votingStart,
        votingEnd: election.votingEnd,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create election",
      data: null,
    });
  }
};

const getElections = async (req, res) => {
  try {
    const { search, status, page, limit } = req.query;

    const elections = await getElectionsService({
      search,
      status,
      page,
      limit,
      teacherId: req.user.role === "Teacher" ? req.user.id : undefined,
      hideDrafts: req.user.role === "Student",
    });
    return res.status(200).json({
      success: true,
      message: "Elections fetched successfully",
      data: elections,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch elections",
      data: null,
    });
  }
};

const getElectionById = async (req, res) => {
  try {
    const { id } = req.params;

    const teacherId = req.user.role === "Teacher" ? req.user.id : undefined;

    const election = await getElectionByIdService(id, teacherId);

    return res.status(200).json({
      success: true,
      message: "Election fetched successfully",
      data: election,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message || "Election not found",
      data: null,
    });
  }
};

const deleteElection = async (req, res) => {
  try {
    await deleteElectionService(req.params.id, req.user.id);
    return res.status(200).json({
      success: true,
      message: "Draft election deleted",
      data: null,
    });
  } catch (error) {
    const statusCode =
      error.message === "Election not found"
        ? 404
        : error.message.includes("not allowed")
          ? 403
          : 400;
    return res
      .status(statusCode)
      .json({ success: false, message: error.message, data: null });
  }
};

const updateElection = async (req, res) => {
  try {
    const { id } = req.params;
    const teacherId = req.user.id;

    const election = await updateElectionService(id, req.body, teacherId);

    return res.status(200).json({
      success: true,
      message: "Election updated successfully",
      data: election,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update election",
      data: null,
    });
  }
};

const setElectionVoting = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;
    const teacherId = req.user.id;

    if (!["open", "close"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be 'open' or 'close'",
        data: null,
      });
    }

    const election = await setElectionVotingService(id, teacherId, action);

    return res.status(200).json({
      success: true,
      message:
        action === "open"
          ? "Voting opened successfully"
          : "Voting closed successfully",
      data: election,
    });
  } catch (error) {
    const statusCode =
      error.message === "Election not found"
        ? 404
        : error.message.includes("not allowed")
          ? 403
          : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update voting status",
      data: null,
    });
  }
};

export {
  createElection,
  getElections,
  getElectionById,
  updateElection,
  setElectionVoting,
  deleteElection,
};
