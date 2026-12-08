import express from "express";
import {
  createAnnouncement,
  getElectionAnnouncements,
  closeAnnouncement,
  updateAnnouncement,
} from "../controllers/announcementController.js";
import { allowedRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/elections/:electionId/announcements",
  protect,
  allowedRoles("Teacher"),
  createAnnouncement,
);
router.get(
  "/elections/:electionId/announcements",
  protect,
  allowedRoles("Teacher", "Student"),
  getElectionAnnouncements,
);
router.put(
  "/announcements/:id",
  protect,
  allowedRoles("Teacher"),
  updateAnnouncement,
);
router.put(
  "/announcements/:id/close",
  protect,
  allowedRoles("Teacher"),
  closeAnnouncement,
);

export default router;
