import express from "express";
import {
  applyCandidate,
  getMyCandidate,
  getElectionCandidates,
  submitCandidate,
  updateCandidateStatusController,
  getCandidatesForReview,
  withdrawCandidate,
} from "../controllers/candidateControllers.js";
import { protect, allowedRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/elections/:electionId/categories/:categoryId/candidates",
  protect,
  allowedRoles("Student"),
  applyCandidate,
);
router.get("/candidates/me", protect, allowedRoles("Student"), getMyCandidate);

router.get(
  "/elections/:electionId/candidates/me",
  protect,
  allowedRoles("Student"),
  getMyCandidate,
);
router.get(
  "/elections/:electionId/candidates",
  protect,
  allowedRoles("Teacher"),
  getElectionCandidates,
);
router.post(
  "/candidates/:id/submit",
  protect,
  allowedRoles("Student"),
  submitCandidate,
);
router.patch(
  "/candidates/:id/withdraw",
  protect,
  allowedRoles("Student"),
  withdrawCandidate,
);
router.put(
  "/candidates/:id/status",
  protect,
  allowedRoles("Teacher"),
  updateCandidateStatusController,
);
router.get(
  "/elections/:electionId/candidates/review",
  protect,
  allowedRoles("Teacher"),
  getCandidatesForReview,
);
export default router;
