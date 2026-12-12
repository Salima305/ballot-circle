import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Teacher from "../models/Teacher.js";
import RefreshToken from "../models/RefreshToken.js";
import Student from "../models/Student.js";
import PasswordResetOTP from "../models/PasswordResetOTP.js";
import { sendPasswordResetOTP } from "./emailService.js";
import { OAuth2Client } from "google-auth-library";

const validateName = (name) => {
  if (!name.trim()) return false;
  if (!/^[A-Za-z\s]+$/.test(name.trim())) return false;
  return true;
};
const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

// Only these fields are ever sent to the client. Never the passwordHash.
const toSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const registerTeacherService = async ({
  name,
  email,
  password,
  confirmPassword,
}) => {
  if (!validateName(name)) {
    throw new Error("Name should contain letters only");
  }

  if (password !== confirmPassword) {
    throw new Error("Password doesn't match");
  }
  if (!passwordRegex.test(password)) {
    throw new Error(
      "Password must be at least 8 characters long and contain at least one uppercase letter and one number.",
    );
  }
  const existingTeacher = await Teacher.findOne({});

  if (existingTeacher) {
    throw new Error("Teacher registration is already closed");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const teacher = await Teacher.create({
    name,
    email,
    passwordHash,
    role: "Teacher",
  });
  return toSafeUser(teacher);
};

const loginTeacherService = async ({ email, password }) => {
  const teacher = await Teacher.findOne({ email });

  if (!teacher) {
    throw new Error("Invalid email or password.");
  }

  const isMatch = await bcrypt.compare(password, teacher.passwordHash);

  if (!isMatch) {
    throw new Error("Invalid email or password.");
  }

  const accessToken = jwt.sign(
    {
      sub: teacher._id.toString(),
      role: teacher.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN,
    },
  );

  const refreshToken = crypto.randomBytes(64).toString("hex");

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  await RefreshToken.create({
    userId: teacher._id,
    userModel: "Teacher",
    tokenHash: refreshTokenHash,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });
  return { teacher: toSafeUser(teacher), accessToken, refreshToken };
};

const refreshService = async ({ refreshToken }) => {
  if (!refreshToken) {
    throw new Error("Refresh token is missing");
  }

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const storedToken = await RefreshToken.findOne({
    tokenHash: refreshTokenHash,
  }).populate("userId");

  if (!storedToken) {
    throw new Error("Invalid refresh token");
  }
  if (storedToken.expiresAt < new Date()) {
    throw new Error("The token has expired");
  }

  // Grace period: two requests (or two tabs) may send the same token at the
  // same moment. If this token was swapped for a new one only seconds ago,
  // accept it once more instead of logging the user out. A token revoked by
  // logout never gets this grace.
  const ROTATION_GRACE_MS = 10 * 1000;
  const justRotated =
    storedToken.rotatedAt &&
    Date.now() - storedToken.rotatedAt.getTime() < ROTATION_GRACE_MS;

  if (storedToken.revokedAt && !justRotated) {
    throw new Error("Refresh token has been revoked.");
  }

  if (!storedToken.revokedAt) {
    storedToken.revokedAt = new Date();
    storedToken.rotatedAt = storedToken.revokedAt;
    await storedToken.save();
  }

  const newRefreshToken = crypto.randomBytes(64).toString("hex");

  const newRefreshTokenHash = crypto
    .createHash("sha256")
    .update(newRefreshToken)
    .digest("hex");
  await RefreshToken.create({
    userId: storedToken.userId,
    userModel: storedToken.userModel,
    tokenHash: newRefreshTokenHash,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  const user = storedToken.userId;
  if (storedToken.userModel === "Student" && user.status !== "active") {
    storedToken.revokedAt = new Date();
    await storedToken.save();
    throw new Error("Student account is not active.");
  }
  const accessToken = jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN },
  );
  return {
    accessToken,
    refreshToken: newRefreshToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

const logoutService = async ({ refreshToken }) => {
  if (!refreshToken) {
    throw new Error("Refresh token is missing");
  }
  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");
  const storedToken = await RefreshToken.findOne({
    tokenHash: refreshTokenHash,
  });

  if (storedToken) {
    storedToken.revokedAt = new Date();
    await storedToken.save();
  }
};

const forgotPasswordService = async ({ email }) => {
  if (!email) {
    throw new Error("Email is required");
  }

  const normalizedEmail = email.toLowerCase().trim();

  let user;
  let userModel;

  const teacher = await Teacher.findOne({ email: normalizedEmail });

  if (teacher) {
    user = teacher;
    userModel = "Teacher";
  } else {
    const student = await Student.findOne({ email: normalizedEmail });
    if (student) {
      user = student;
      userModel = "Student";
    }
  }

  // Unknown email: stop quietly. The controller sends the same
  // "If an account exists..." reply either way, so nobody can use this
  // form to find out which emails are registered.
  if (!user) {
    return;
  }
  const otp = crypto.randomInt(100000, 1000000).toString();
  const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await PasswordResetOTP.updateMany(
    {
      userId: user._id,
      userModel,
      verifiedAt: null,
      usedAt: null,
    },
    { $set: { usedAt: new Date() } },
  );

  await PasswordResetOTP.create({
    userId: user._id,
    userModel,
    otpHash,
    expiresAt,
  });
  await sendPasswordResetOTP(normalizedEmail, otp);
};

const verifyOTPService = async ({ email, otp }) => {
  if (!email || !otp) {
    throw new Error("Email and OTP are required");
  }
  const normalizedEmail = email.toLowerCase().trim();

  let user;
  let userModel;

  const teacher = await Teacher.findOne({ email: normalizedEmail });
  if (teacher) {
    user = teacher;
    userModel = "Teacher";
  } else {
    const student = await Student.findOne({
      email: normalizedEmail,
    });
    if (student) {
      user = student;
      userModel = "Student";
    }
  }

  if (!user) {
    throw new Error("Invalid OTP");
  }

  const otpRecord = await PasswordResetOTP.findOne({
    userId: user._id,
    userModel,
    usedAt: null,
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw new Error("OTP not found");
  }

  if (otpRecord.expiresAt < new Date()) {
    throw new Error("OTP has expired");
  }

  if (otpRecord.attempts >= 5) {
    throw new Error("Too many incorrect attempts");
  }

  const enteredOTPHash = crypto.createHash("sha256").update(otp).digest("hex");

  if (enteredOTPHash !== otpRecord.otpHash) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    throw new Error("Invalid OTP");
  }

  otpRecord.verifiedAt = new Date();

  const resetToken = crypto.randomBytes(32).toString("hex");

  const resetTokenHash = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

  otpRecord.resetTokenHash = resetTokenHash;
  otpRecord.resetTokenExpiresAt = resetTokenExpiresAt;
  await otpRecord.save();
  return { resetToken };
};

const resetPasswordService = async ({
  email,
  resetToken,
  newPassword,
  confirmPassword,
}) => {
  if (!email || !resetToken || !newPassword || !confirmPassword) {
    throw new Error("All fields are required");
  }
  if (newPassword !== confirmPassword) {
    throw new Error("Password doesn't match");
  }
  if (!passwordRegex.test(newPassword)) {
    throw new Error(
      "Password must be at least 8 characters long and contain at least one uppercase letter and one number.",
    );
  }

  const normalizedEmail = email.toLowerCase().trim();

  let user;
  let userModel;

  const teacher = await Teacher.findOne({
    email: normalizedEmail,
  });
  if (teacher) {
    user = teacher;
    userModel = "Teacher";
  } else {
    const student = await Student.findOne({
      email: normalizedEmail,
    });

    if (student) {
      user = student;
      userModel = "Student";
    }
  }
  if (!user) {
    throw new Error("Invalid reset request");
  }

  const otpRecord = await PasswordResetOTP.findOne({
    userId: user._id,
    userModel,
    verifiedAt: { $ne: null },
    usedAt: null,
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    throw new Error("Password reset authorization is invalid");
  }

  if (
    !otpRecord.resetTokenExpiresAt ||
    otpRecord.resetTokenExpiresAt < new Date()
  ) {
    throw new Error("Password reset authorization has expired");
  }
  const resetTokenHash = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  if (resetTokenHash !== otpRecord.resetTokenHash) {
    throw new Error("Invalid reset authorization");
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  user.passwordHash = passwordHash;
  await user.save();

  otpRecord.usedAt = new Date();
  otpRecord.resetTokenHash = null;
  otpRecord.resetTokenExpiresAt = null;
  await otpRecord.save();

  await RefreshToken.updateMany(
    {
      userId: user._id,
      userModel,
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    },
  );
};

const googleLoginService = async ({ credential, userModel }) => {
  if (!credential) {
    throw new Error("Google credential is required");
  }
  const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  const { sub, email, email_verified } = payload;

  if (!email_verified) {
    throw new Error("Google email is not verified");
  }

  let user;

  if (userModel === "Student") {
    user = await Student.findOne({ email });
  } else if (userModel === "Teacher") {
    user = await Teacher.findOne({ email });
  } else {
    throw new Error("Invalid user type");
  }

  if (!user) {
    throw new Error("Account not found");
  }

  if (userModel === "Student") {
    if (user.status === "invited") {
      throw new Error("Please activate your account first");
    }

    if (user.status === "suspended") {
      throw new Error("Your account has been suspended");
    }
  }

  const accessToken = jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN },
  );

  const refreshToken = crypto.randomBytes(64).toString("hex");

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  await RefreshToken.create({
    userId: user._id,
    userModel,
    tokenHash: refreshTokenHash,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });
  return { user: toSafeUser(user), accessToken, refreshToken };
};

const loginStudentService = async ({ email, password, kiosk = false }) => {
  const student = await Student.findOne({ email });
  if (!student) {
    throw new Error("Invalid email or password.");
  }

  if (student.status === "suspended") {
    throw new Error("Student account is suspended.");
  }
  if (student.status !== "active") {
    throw new Error("Student must activate the account first");
  }
  if (!student.passwordHash) {
    const error = new Error(
      "Your student account has not been activated yet. Please activate your account before signing in.",
    );
    error.statusCode = 403;
    throw error;
  }
  const isMatch = await bcrypt.compare(password, student.passwordHash);
  if (!isMatch) {
    throw new Error("Invalid email or password.");
  }
  // A kiosk login starts a new kiosk session. Its id goes into the token
  // (ksid) and onto the student; a newer kiosk login replaces the old one.
  let kioskSessionId = null;
  if (kiosk) {
    kioskSessionId = crypto.randomBytes(16).toString("hex");
    await Student.updateOne(
      { _id: student._id },
      { $set: { kioskSessionId } },
    );
  }

  const accessToken = jwt.sign(
    {
      sub: student._id.toString(),
      role: student.role,
      ...(kioskSessionId && { ksid: kioskSessionId }),
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: kiosk ? "10m" : process.env.ACCESS_TOKEN_EXPIRES_IN,
    },
  );
  let refreshToken = null;
  if (!kiosk) {
    refreshToken = crypto.randomBytes(64).toString("hex");

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    await RefreshToken.create({
      userId: student._id,
      userModel: "Student",
      tokenHash: refreshTokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
  }
  return { student: toSafeUser(student), accessToken, refreshToken };
};

// Ends a kiosk session: its token stops working at once. Matching on the
// id means an old session can never end a newer one.
const endKioskSessionService = async ({ studentId, kioskSessionId }) => {
  if (!kioskSessionId) return;
  await Student.updateOne(
    { _id: studentId, kioskSessionId },
    { $set: { kioskSessionId: null } },
  );
};

// Used by the kiosk's "Exit kiosk" button: checks the signed-in teacher's
// own password again before the kiosk tab goes back to the dashboard.
const verifyTeacherPasswordService = async ({ teacherId, password }) => {
  if (!password) {
    throw new Error("Password is required");
  }

  const teacher = await Teacher.findById(teacherId);
  if (!teacher) {
    throw new Error("Teacher not found");
  }

  const isMatch = await bcrypt.compare(password, teacher.passwordHash);
  if (!isMatch) {
    throw new Error("Incorrect password.");
  }
};

export {
  endKioskSessionService,
  verifyTeacherPasswordService,
  registerTeacherService,
  loginTeacherService,
  refreshService,
  logoutService,
  forgotPasswordService,
  verifyOTPService,
  resetPasswordService,
  googleLoginService,
  loginStudentService,
};
