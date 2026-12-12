import express from "express";
import {
  allowedRoles,
  protect,
  requireKioskSession,
} from "../middleware/authMiddleware.js";
import {
  getActiveElections,
  getApprovedCandidates,
  getMyVotingStatus,
  getElectionResults,
  publishResults,
  getPublishedResults,
  castBallot,
} from "../controllers/votingControllers.js";

const router = express.Router();

// Every student voting route needs a kiosk token (requireKioskSession).

router.get(
  "/elections/active",
  protect,
  allowedRoles("Student"),
  requireKioskSession,
  getActiveElections,
);

router.post(
  "/elections/:electionId/votes/batch",
  protect,
  allowedRoles("Student"),
  requireKioskSession,
  castBallot,
);
router.get(
  "/elections/:electionId/candidates/approved",
  protect,
  allowedRoles("Student"),
  requireKioskSession,
  getApprovedCandidates,
);
router.get(
  "/elections/:electionId/votes/me",
  protect,
  allowedRoles("Student"),
  requireKioskSession,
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
