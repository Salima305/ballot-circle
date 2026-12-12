import express from "express";
import {
  registerTeacher,
  loginTeacher,
  refreshToken,
  logout,
  forgotPassword,
  verifyOTP,
  resetPassword,
  googleStudentLogin,
  googleTeacherLogin,
  loginStudent,
  loginStudentKiosk,
  verifyTeacherPassword,
  endKioskSession,
} from "../controllers/authControllers.js";
import { protect, allowedRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/teacher/register", registerTeacher);
router.post("/teacher/login", loginTeacher);
router.post("/refresh", refreshToken);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPassword);
router.post("/student/google", googleStudentLogin);
router.post("/teacher/google", googleTeacherLogin);
router.post("/student/login", loginStudent);
router.post("/student/kiosk-login", loginStudentKiosk);
router.post(
  "/student/kiosk-logout",
  protect,
  allowedRoles("Student"),
  endKioskSession,
);
router.post(
  "/teacher/verify-password",
  protect,
  allowedRoles("Teacher"),
  verifyTeacherPassword,
);

export default router;
