import express, { Router } from "express";
import {
  inviteStudent,
  activateStudent,
  getAllStudents,
  getStudent,
  getProfile,
  updateProfile,
  resendInvitation,
  suspendStudent,
  reactivateStudent,
  getSupporterStudents,
  updateStudent,
  deleteStudent,
} from "../controllers/studentControllers.js";
import { protect, allowedRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/invite", protect, allowedRoles("Teacher"), inviteStudent);
router.post("/activate", activateStudent);
router.get("/", protect, allowedRoles("Teacher"), getAllStudents);
router.get(
  "/supporters",
  protect,
  allowedRoles("Student"),
  getSupporterStudents,
);
router.get("/profile", protect, allowedRoles("Student"), getProfile);
router.put("/profile", protect, allowedRoles("Student"), updateProfile);
router.get("/:id", protect, allowedRoles("Teacher"), getStudent);
router.put("/:id", protect, allowedRoles("Teacher"), updateStudent);
router.delete("/:id", protect, allowedRoles("Teacher"), deleteStudent);
router.post(
  "/:id/resend-invitation",
  protect,
  allowedRoles("Teacher"),
  resendInvitation,
);
router.patch("/:id/suspend", protect, allowedRoles("Teacher"), suspendStudent);
router.patch(
  "/:id/reactivate",
  protect,
  allowedRoles("Teacher"),
  reactivateStudent,
);
export default router;
