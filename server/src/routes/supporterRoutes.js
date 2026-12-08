import express from "express";

import {
  inviteSupporter,
  getMySupporterInvitations,
  respondToSupporterInvitation,
  getCandidateSupporters,
} from "../controllers/supporterControllers.js";
import { protect, allowedRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/candidates/:candidateId/supporters",
  protect,
  allowedRoles("Student"),
  inviteSupporter,
);
router.get(
  "/supporters/invitations",
  protect,
  allowedRoles("Student"),
  getMySupporterInvitations,
);
router.put(
  "/supporters/invitations/:id",
  protect,
  allowedRoles("Student"),
  respondToSupporterInvitation,
);
router.get(
  "/candidates/:candidateId/supporters",
  protect,
  allowedRoles("Student", "Teacher"),
  getCandidateSupporters,
);

export default router;
