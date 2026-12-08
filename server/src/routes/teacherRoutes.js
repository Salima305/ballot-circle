import express from "express";

import {
  getTeacherProfile,
  updateTeacherProfile,
} from "../controllers/teacherControllers.js";

import { protect, allowedRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/profile", protect, allowedRoles("Teacher"), getTeacherProfile);
router.put("/profile", protect, allowedRoles("Teacher"), updateTeacherProfile);

export default router;
