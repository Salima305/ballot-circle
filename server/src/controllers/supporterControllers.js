import {
  inviteSupporterService,
  getMySupporterInvitationsService,
  respondToSupporterInvitationService,
  getCandidateSupportersService,
} from "../services/supporterServices.js";

const inviteSupporter = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const { supporterStudentId } = req.body;
    console.log("candidateId:", candidateId);
    console.log("supporterStudentId:", supporterStudentId);

    const result = await inviteSupporterService({
      candidateId,
      studentId: req.user.id,
      supporterStudentId,
    });
    return res.status(201).json({
      success: true,
      message: "Supporter invitation sent successfully.",
      data: result,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getMySupporterInvitations = async (req, res) => {
  try {
    const result = await getMySupporterInvitationsService({
      studentId: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: "Supporter invitations fetched successfully.",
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

const respondToSupporterInvitation = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await respondToSupporterInvitationService({
      invitationId: id,
      studentId: req.user.id,
      status,
    });

    return res.status(200).json({
      success: true,
      message: "Supporter invitation updated successfully.",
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

const getCandidateSupporters = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const result = await getCandidateSupportersService({
      candidateId,
      studentId: req.user.id,
      role: req.user.role,
    });
    return res.status(200).json({
      success: true,
      message: "Candidate supporters fetched successfully.",
      data: result,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

export {
  inviteSupporter,
  getMySupporterInvitations,
  respondToSupporterInvitation,
  getCandidateSupporters,
};
