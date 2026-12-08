import Announcement from "../models/Announcement.js";
import Election from "../models/Election.js";

const createAnnouncementService = async ({
  electionId,
  title,
  message,
  teacherId,
}) => {
  if (!electionId) {
    throw new Error("ElectoinId is required");
  }
  if (!title || !title.trim()) {
    throw new Error("Announcement title is required.");
  }
  if (!message || !message.trim()) {
    throw new Error("Announcement message is required.");
  }
  if (!teacherId) {
    throw new Error("Teacher authentication is required.");
  }
  const election = await Election.findOne({
    _id: electionId,
    createdBy: teacherId,
  });

  if (!election) {
    const error = new Error(
      "You are not authorized to manage announcements for this election.",
    );
    error.statusCode = 403;
    throw error;
  }
  const announcement = await Announcement.create({
    electionId,
    title: title.trim(),
    message: message.trim(),
    status: "active",
    createdBy: teacherId,
  });
  return {
    announcementId: announcement._id,
    electionId: announcement.electionId,
    title: announcement.title,
    message: announcement.message,
    status: announcement.status,
  };
};

const getElectionAnnouncementsService = async ({ electionId }) => {
  if (!electionId) {
    throw new Error("Election ID is required.");
  }
  const election = await Election.findById(electionId);

  if (!election) {
    throw new Error("Election not found.");
  }
  const announcements = await Announcement.find({ electionId }).sort({
    createdAt: -1,
  });
  return announcements.map((announcement) => ({
    announcementId: announcement._id,
    title: announcement.title,
    message: announcement.message,
    status: announcement.status,
    createdAt: announcement.createdAt,
  }));
};

const closeAnnouncementService = async ({ announcementId, teacherId }) => {
  if (!announcementId) {
    throw new Error("Announcement ID is required.");
  }
  if (!teacherId) {
    throw new Error("Teacher authentication is required.");
  }

  const announcement = await Announcement.findById(announcementId);

  if (!announcement) {
    throw new Error("Announcement not found.");
  }

  if (announcement.status === "closed") {
    throw new Error("Announcement is already closed.");
  }
  announcement.status = "closed";
  announcement.closedBy = teacherId;
  announcement.closedAt = new Date();

  await announcement.save();

  return {
    announcementId: announcement._id,
    status: announcement.status,
  };
};

const updateAnnouncementService = async ({
  announcementId,
  title,
  message,
  teacherId,
}) => {
  if (!announcementId) {
    const error = new Error("Announcement ID is required.");
    error.statusCode = 400;
    throw error;
  }

  if (!teacherId) {
    const error = new Error("Teacher authentication is required.");
    error.statusCode = 401;
    throw error;
  }

  if (typeof title !== "string" || !title.trim()) {
    const error = new Error("Announcement title is required.");
    error.statusCode = 400;
    throw error;
  }

  if (typeof message !== "string" || !message.trim()) {
    const error = new Error("Announcement message is required.");
    error.statusCode = 400;
    throw error;
  }

  const announcement = await Announcement.findById(announcementId);

  if (!announcement) {
    const error = new Error("Announcement not found.");
    error.statusCode = 404;
    throw error;
  }

  const election = await Election.findOne({
    _id: announcement.electionId,
    createdBy: teacherId,
  });

  if (!election) {
    const error = new Error(
      "You are not authorized to manage announcements for this election.",
    );
    error.statusCode = 403;
    throw error;
  }

  if (announcement.status !== "active") {
    const error = new Error("Only active announcements can be edited.");
    error.statusCode = 409;
    throw error;
  }

  announcement.title = title.trim();
  announcement.message = message.trim();

  await announcement.save();

  return {
    announcementId: announcement._id,
    electionId: announcement.electionId,
    title: announcement.title,
    message: announcement.message,
    status: announcement.status,
    createdAt: announcement.createdAt,
    updatedAt: announcement.updatedAt,
  };
};

export {
  createAnnouncementService,
  getElectionAnnouncementsService,
  closeAnnouncementService,
  updateAnnouncementService,
};
