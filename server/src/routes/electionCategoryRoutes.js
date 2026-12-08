import express from "express";

import {
  createElectionCategory,
  getElectionCategories,
  updateElectionCategory,
  deactivateElectionCategory,
  activateElectionCategory,
} from "../controllers/electionCategoryControllers.js";

import { protect, allowedRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/:electionId/categories",
  protect,
  allowedRoles("Teacher"),
  createElectionCategory,
);

router.get(
  "/:electionId/categories",
  protect,
  allowedRoles("Teacher", "Student"),
  getElectionCategories,
);

router.put(
  "/:electionId/categories/:categoryId",
  protect,
  allowedRoles("Teacher"),
  updateElectionCategory,
);
router.patch(
  "/:electionId/categories/:categoryId/deactivate",
  protect,
  allowedRoles("Teacher"),
  deactivateElectionCategory,
);
router.patch(
  "/:electionId/categories/:categoryId/activate",
  protect,
  allowedRoles("Teacher"),
  activateElectionCategory,
);
export default router;
