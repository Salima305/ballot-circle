import {
  registerTeacherService,
  loginTeacherService,
  refreshService,
  logoutService,
  forgotPasswordService,
  verifyOTPService,
  resetPasswordService,
  googleLoginService,
  loginStudentService,
  verifyTeacherPasswordService,
  endKioskSessionService,
} from "../services/authServices.js";

const registerTeacher = async (req, res) => {
  console.log("REGISTER TEACHER CONTROLLER HIT");
  try {
    const { name, email, password, confirmPassword } = req.body;
    const teacher = await registerTeacherService({
      name,
      email,
      password,
      confirmPassword,
    });
    res.status(201).json({
      success: true,
      message: "Teacher registered successfully",
      data: { teacher },
    });
  } catch (error) {
    console.log("REGISTER TEACHER ERROR:", error.message);

    res.status(400).json({
      success: false,
      message: error.message || "Registration failed.",
      data: null,
    });
  }
};

const loginTeacher = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginTeacherService({ email, password });
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        teacher: result.teacher,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Login failed.",
      data: null,
    });
  }
};

const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    const result = await refreshService({ refreshToken });
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || "Token refresh failed",
      data: null,
    });
  }
};

const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    await logoutService({ refreshToken });
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({
      success: true,
      message: "Logout successful",
      data: null,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Logout failed",
      data: null,
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    await forgotPasswordService({ email });
    res.status(200).json({
      success: true,
      message: "If an account exists with this email, an OTP has been sent.",
      data: null,
    });
  } catch (error) {
    res
      .status(error.statusCode || 400)
      .json({ success: false, message: error.message, data: null });
  }
};

const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const result = await verifyOTPService({ email, otp });
    res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      data: result,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, resetToken, newPassword, confirmPassword } = req.body;
    await resetPasswordService({
      email,
      resetToken,
      newPassword,
      confirmPassword,
    });
    res.status(200).json({
      success: true,
      message: "Password reset successfully",
      data: null,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const googleStudentLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    const result = await googleLoginService({
      credential,
      userModel: "Student",
    });
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.status(200).json({
      success: true,
      message: "Google login successful",
      data: {
        student: result.user,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || "Google login failed",
      data: null,
    });
  }
};

const googleTeacherLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    const result = await googleLoginService({
      credential,
      userModel: "Teacher",
    });
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.status(200).json({
      success: true,
      message: "Google login successful",
      data: {
        teacher: result.user,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || "Google login failed",
      data: null,
    });
  }
};

const loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginStudentService({ email, password });
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        student: result.student,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Login failed.",
      data: null,
    });
  }
};

const loginStudentKiosk = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginStudentService({ email, password, kiosk: true });
    return res.status(200).json({
      success: true,
      message: "Student kiosk login successful",
      data: {
        student: result.student,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    return res.status(error.statusCode || 401).json({
      success: false,
      message: error.message || "Student login failed",
      data: null,
    });
  }
};

// 400 (not 401) for a wrong password on purpose: the client treats 401 as
// "access token expired" and would try to refresh the session instead.
const verifyTeacherPassword = async (req, res) => {
  try {
    await verifyTeacherPasswordService({
      teacherId: req.user.id,
      password: req.body.password,
    });
    res.status(200).json({
      success: true,
      message: "Password confirmed",
      data: null,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message, data: null });
  }
};

// Called by the kiosk when a student's session is cleared ("Done", the
// timer, or walking away), so the token stops working straight away.
const endKioskSession = async (req, res) => {
  try {
    await endKioskSessionService({
      studentId: req.user.id,
      kioskSessionId: req.user.kioskSessionId,
    });
    res
      .status(200)
      .json({ success: true, message: "Kiosk session ended", data: null });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message, data: null });
  }
};

export {
  endKioskSession,
  verifyTeacherPassword,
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
};
