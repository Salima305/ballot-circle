import Student from "../models/Student.js";
import StudentInvitation from "../models/StudentInvitation.js";
import crypto from "crypto";
import Teacher from "../models/Teacher.js";
import { sendStudentInvitation, EMAIL_SEND_FAILED } from "./emailService.js";
import bcrypt from "bcrypt";
import RefreshToken from "../models/RefreshToken.js";
import SupporterInvitation from "../models/SupporterInvitation.js";

const inviteStudentService = async ({
  name,
  email,
  rollNo,
  attendancePercentage,
  teacherId,
}) => {
  if (!name || typeof name !== "string" || name.trim().length < 2) {
    throw new Error("Name is required and must be at least 2 characters");
  }
  if (!email || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error("A valid email is required");
  }
  if (!rollNo || typeof rollNo !== "string" || rollNo.trim() === "") {
    throw new Error("Roll number is required");
  }
  const normalizedRollNo = rollNo.trim().replace(/^0+(?=\d)/, "");
  if (
    attendancePercentage === undefined ||
    attendancePercentage === null ||
    typeof attendancePercentage !== "number" ||
    attendancePercentage < 0 ||
    attendancePercentage > 100
  ) {
    throw new Error("Attendance percentage must be a number between 0 and 100");
  }
  const normalizedEmail = email.trim().toLowerCase();
  const existingStudent = await Student.findOne({ email: normalizedEmail });
  if (existingStudent) {
    throw new Error("Student is already invited");
  }
  const existingRollNo = await Student.findOne({ rollNo: normalizedRollNo });
  if (existingRollNo) {
    throw new Error("A student with this roll number already exists");
  }
  if (!teacherId) {
    throw new Error("Teacher authentication is required");
  }

  const teacher = await Teacher.findById(teacherId).select("name");
  if (!teacher) {
    throw new Error("Teacher not found");
  }

  if (!process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL is not set in environment variables");
  }

  const student = await Student.create({
    name: name,
    email: email,
    rollNo: normalizedRollNo,
    attendancePercentage,
    status: "invited",
  });

  const activationToken = crypto.randomBytes(64).toString("hex");
  const activationTokenHash = crypto
    .createHash("sha256")
    .update(activationToken)
    .digest("hex");
  await StudentInvitation.create({
    studentId: student._id,
    tokenHash: activationTokenHash,
    createdBy: teacherId,
    expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
  });

  const activationLink = `${process.env.CLIENT_URL}/activate?token=${activationToken}`;

  // The student is already saved at this point. If only the email fails,
  // keep the student and report it, so the teacher can use
  // "Resend Invitation" later instead of hitting "already exists".
  let emailSent = true;
  try {
    await sendStudentInvitation(student.email, activationLink, teacher.name);
  } catch (error) {
    if (error.code !== EMAIL_SEND_FAILED) throw error;
    emailSent = false;
  }

  return {
    studentId: student._id,
    name: student.name,
    email: student.email,
    status: student.status,
    emailSent,
  };
};

const activateStudentService = async ({ token, password, confirmPassword }) => {
  const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

  if (!password) {
    throw new Error("Password is required");
  }
  if (!confirmPassword) {
    throw new Error("Confirm password is required");
  }
  if (!passwordRegex.test(password)) {
    throw new Error(
      "Password must be at least 8 characters long and contain at least one uppercase letter and one number.",
    );
  }

  if (password !== confirmPassword) {
    throw new Error("Password doesn't match");
  }

  if (!token) {
    throw new Error("Token is not found");
  }

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const invitation = await StudentInvitation.findOne({
    tokenHash,
  });
  if (!invitation) {
    throw new Error("Invalid or expired invitation token");
  }
  if (invitation.expiresAt < new Date()) {
    throw new Error("Invitation is expired, can't proceed the activation");
  }
  if (invitation.usedAt !== null) {
    throw new Error("This invitation has already been consumed");
  }
  const student = await Student.findById(invitation.studentId);
  if (!student) {
    throw new Error("Can't find the student");
  }
  if (student.status === "active") {
    throw new Error("Student account is already activated.");
  }
  const passwordHash = await bcrypt.hash(password, 10);
  student.status = "active";
  student.activatedAt = new Date();
  student.passwordHash = passwordHash;
  invitation.usedAt = new Date();
  await student.save();
  await invitation.save();
  return {
    studentId: student._id,
    name: student.name,
    email: student.email,
  };
};

// Search text is used inside a regular expression, so characters like "."
// or "(" must be escaped to be matched literally.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// One page of students, with optional search and status filter.
const getAllStudentsService = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "all",
} = {}) => {
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

  const filter = {};
  if (["invited", "active", "suspended"].includes(status)) {
    filter.status = status;
  }

  const term = String(search).trim();
  if (term) {
    const pattern = new RegExp(escapeRegex(term), "i");
    filter.$or = [{ name: pattern }, { email: pattern }, { rollNo: pattern }];
  }

  // The page of students and the total count are fetched together.
  const [students, total] = await Promise.all([
    Student.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Student.countDocuments(filter),
  ]);

  return {
    students,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

const getStudentService = async (id) => {
  const student = await Student.findById(id)
    .select("-passwordHash")
    .populate("name email")
    .sort({ createdAt: -1 });
  if (!student) {
    throw new Error("Student not found.");
  }
  return student;
};

const updateStudentService = async (
  studentId,
  { name, email, rollNo, attendancePercentage },
) => {
  if (!name?.trim() || !email?.trim() || !rollNo?.trim()) {
    const error = new Error("All fields are required.");
    error.statusCode = 400;
    throw error;
  }

  // Attendance decides who may stand and vote, so the teacher can correct it.
  const attendance = Number(attendancePercentage);
  if (
    attendancePercentage === undefined ||
    attendancePercentage === "" ||
    Number.isNaN(attendance) ||
    attendance < 0 ||
    attendance > 100
  ) {
    const error = new Error("Attendance must be a number between 0 and 100.");
    error.statusCode = 400;
    throw error;
  }

  try {
    const student = await Student.findByIdAndUpdate(
      studentId,
      {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        rollNo: rollNo.trim(),
        attendancePercentage: attendance,
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("-passwordHash");

    if (!student) {
      const error = new Error("Student not found.");
      error.statusCode = 404;
      throw error;
    }

    return student;
  } catch (error) {
    if (error.code === 11000) {
      const duplicateError = new Error("Email or roll number already exists.");
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

const getSupporterStudentsService = async ({ studentId, candidateId }) => {
  const students = await Student.find({
    _id: { $ne: studentId },
    status: "active",
  })
    .select("name email rollNo")
    .sort({ name: 1 });

  const invitations = await SupporterInvitation.find({
    candidateId,
  }).select("supporterStudentId status");

  const invitationMap = new Map(
    invitations.map((invitation) => [
      invitation.supporterStudentId.toString(),
      invitation.status,
    ]),
  );

  return students.map((student) => ({
    ...student.toObject(),
    invitationStatus: invitationMap.get(student._id.toString()) || null,
  }));
};

const getProfileService = async (id) => {
  const student = await Student.findById(id);
  if (!student) {
    throw new Error("Student not found");
  }
  return student;
};

const updateProfileService = async (id, phone) => {
  const student = await Student.findByIdAndUpdate(id, { phone }, { new: true });
  if (!student) {
    throw new Error("Student not found");
  }
  return student;
};

const resendInvitaionService = async (studentId, teacherId) => {
  const student = await Student.findById(studentId);
  if (!student) {
    throw new Error("Student not found");
  }
  if (student.status === "active") {
    throw new Error("Student is already activated the account");
  }

  const activationToken = crypto.randomBytes(64).toString("hex");
  const activationTokenHash = crypto
    .createHash("sha256")
    .update(activationToken)
    .digest("hex");
  const invitation = await StudentInvitation.findOne({
    studentId: student._id,
  });

  if (!invitation) {
    throw new Error("Student invitation not found");
  }
  invitation.tokenHash = activationTokenHash;
  invitation.createdBy = teacherId;
  invitation.expiresAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  invitation.usedAt = null;

  await invitation.save();

  const activationLink = `${process.env.CLIENT_URL}/activate?token=${activationToken}`;
  const teacher = await Teacher.findById(teacherId);
  await sendStudentInvitation(student.email, activationLink, teacher.name);
  return {
    studentId: student._id,
    name: student.name,
    email: student.email,
    status: student.status,
  };
};

const suspendStudentService = async (studentId) => {
  if (!studentId) {
    const error = new Error("Student ID is required.");
    error.statusCode = 400;
    throw error;
  }
  const student = await Student.findById(studentId);
  if (!student) {
    const error = new Error("Student not found.");
    error.statusCode = 404;
    throw error;
  }
  if (student.status === "invited") {
    const error = new Error("An invited student cannot be suspended.");
    error.statusCode = 400;
    throw error;
  }
  if (student.status === "suspended") {
    const error = new Error("Student is already suspended.");
    error.statusCode = 409;
    throw error;
  }
  student.status = "suspended";
  await student.save();
  await RefreshToken.updateMany(
    { userId: student._id, userModel: "Student", revokedAt: null },
    {
      $set: { revokedAt: new Date() },
    },
  );
  return student;
};

const reactivateStudentService = async (studentId) => {
  if (!studentId) {
    const error = new Error("Student ID is required.");
    error.statusCode = 400;
    throw error;
  }
  const student = await Student.findById(studentId);

  if (!student) {
    const error = new Error("Student not found.");
    error.statusCode = 404;
    throw error;
  }
  if (student.status === "invited") {
    const error = new Error(
      "An invited student has not activated the account yet.",
    );
    error.statusCode = 400;
    throw error;
  }
  if (student.status === "active") {
    const error = new Error("Student is already active.");
    error.statusCode = 409;
    throw error;
  }
  student.status = "active";
  await student.save();
  return student;
};
// Delete a student who never activated their account (status "invited").
// An activated student may have applied, supported or voted, and deleting
// them would break those records, so for them "Suspend" is used instead.
const deleteStudentService = async (studentId) => {
  const student = await Student.findById(studentId);

  if (!student) {
    const error = new Error("Student not found.");
    error.statusCode = 404;
    throw error;
  }

  if (student.status !== "invited") {
    const error = new Error(
      "Only students who have not activated their account can be deleted. Suspend this student instead.",
    );
    error.statusCode = 400;
    throw error;
  }

  await StudentInvitation.deleteMany({ studentId: student._id });
  await Student.deleteOne({ _id: student._id });
};

export {
  deleteStudentService,
  inviteStudentService,
  activateStudentService,
  getAllStudentsService,
  getStudentService,
  getProfileService,
  updateProfileService,
  resendInvitaionService,
  suspendStudentService,
  reactivateStudentService,
  getSupporterStudentsService,
  updateStudentService,
};
