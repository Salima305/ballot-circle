import express from "express";

import {
  createElection,
  getElections,
  getElectionById,
  updateElection,
  setElectionVoting,
  deleteElection,
} from "../controllers/electionControllers.js";

import { protect, allowedRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, allowedRoles("Teacher"), createElection);

router.get("/", protect, allowedRoles("Teacher", "Student"), getElections);

router.get(
  "/:id",
  protect,
  allowedRoles("Teacher", "Student"),
  getElectionById,
);

router.put("/:id", protect, allowedRoles("Teacher"), updateElection);
router.delete("/:id", protect, allowedRoles("Teacher"), deleteElection);
router.patch(
  "/:id/voting-control",
  protect,
  allowedRoles("Teacher"),
  setElectionVoting,
);
export default router;
