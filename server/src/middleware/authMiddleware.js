import jwt from "jsonwebtoken";
import Student from "../models/Student.js";

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
      data: null,
    });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    req.user = {
      id: decoded.sub,
      role: decoded.role,
      kioskSessionId: decoded.ksid || null,
    };
    if (decoded.role === "Student") {
      const student = await Student.findById(decoded.sub).select(
        "status +kioskSessionId",
      );
      if (!student) {
        return res.status(401).json({
          success: false,
          message: "Student account not found",
          data: null,
        });
      }
      if (student.status !== "active") {
        return res.status(403).json({
          success: false,
          message: "Student account is not active",
          data: null,
        });
      }
      // A kiosk token only works while its session is still the current one.
      if (decoded.ksid && decoded.ksid !== student.kioskSessionId) {
        return res.status(401).json({
          success: false,
          message: "This kiosk session has ended. Please sign in again.",
          data: null,
        });
      }
    }
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
      data: null,
    });
  }
};

const allowedRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to do this action",
        data: null,
      });
    }
    next();
  };
};

// Voting routes: only a token from the classroom kiosk is accepted, so a
// student cannot vote from their own phone or laptop with a normal login.
// (protect has already checked that the kiosk session is still current.)
const requireKioskSession = (req, res, next) => {
  if (!req.user?.kioskSessionId) {
    return res.status(403).json({
      success: false,
      message: "Voting is only available at the classroom voting kiosk.",
      data: null,
    });
  }
  next();
};

export { protect, allowedRoles, requireKioskSession };
