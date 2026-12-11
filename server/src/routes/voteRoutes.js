import express from "express";
import { allowedRoles, protect } from "../middleware/authMiddleware.js";
import {
  getActiveElections,
  getApprovedCandidates,
  getMyVotingStatus,
  getElectionResults,
  publishResults,
  getPublishedResults,
  castVote,
  castBallot,
} from "../controllers/votingControllers.js";

const router = express.Router();

router.get(
  "/elections/active",
  protect,
  allowedRoles("Student"),
  getActiveElections,
);

router.post(
  "/elections/:electionId/votes",
  protect,
  allowedRoles("Student"),
  castVote,
);
router.post(
  "/elections/:electionId/votes/batch",
  protect,
  allowedRoles("Student"),
  castBallot,
);
router.get(
  "/elections/:electionId/candidates/approved",
  protect,
  allowedRoles("Student"),
  getApprovedCandidates,
);
router.get(
  "/elections/:electionId/votes/me",
  protect,
  allowedRoles("Student"),
  getMyVotingStatus,
);
router.get(
  "/elections/:electionId/results",
  protect,
  allowedRoles("Teacher"),
  getElectionResults,
);
router.patch(
  "/elections/:electionId/results/publish",
  protect,
  allowedRoles("Teacher"),
  publishResults,
);
router.get(
  "/elections/:electionId/results/published",
  protect,
  allowedRoles("Student"),
  getPublishedResults,
);
export default router;
