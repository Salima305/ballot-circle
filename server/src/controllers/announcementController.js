import {
  createAnnouncementService,
  getElectionAnnouncementsService,
  closeAnnouncementService,
  updateAnnouncementService,
} from "../services/announcementServices.js";

const createAnnouncement = async (req, res) => {
  try {
    const { electionId } = req.params;
    const { title, message } = req.body;
    const teacherId = req.user.id;
    const result = await createAnnouncementService({
      electionId,
      title,
      message,
      teacherId: req.user.id,
    });
    return res.status(201).json({
      success: true,
      message: "Announcement created successfully.",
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

const getElectionAnnouncements = async (req, res) => {
  try {
    const { electionId } = req.params;
    const result = await getElectionAnnouncementsService({ electionId });
    return res.status(200).json({
      success: true,
      message: "Announcements fetched successfully.",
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

const updateAnnouncement = async (req, res) => {
  try {
    const result = await updateAnnouncementService({
      announcementId: req.params.id,
      title: req.body.title,
      message: req.body.message,
      teacherId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Announcement updated successfully.",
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

const closeAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await closeAnnouncementService({
      announcementId: id,
      teacherId: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: "Announcement closed successfully.",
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
  createAnnouncement,
  getElectionAnnouncements,
  closeAnnouncement,
  updateAnnouncement,
};
