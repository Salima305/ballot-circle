import { loginStudentService } from "../services/authServices.js";
import {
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
  deleteStudentService,
} from "../services/studentServices.js";

const inviteStudent = async (req, res) => {
  try {
    const { name, email, rollNo, attendancePercentage } = req.body;
    const teacherId = req.user.id;
    const result = await inviteStudentService({
      name,
      email,
      rollNo,
      attendancePercentage,
      teacherId,
    });
    res.status(201).json({
      success: true,
      message: result.emailSent
        ? "Student invitation created successfully."
        : "Student added, but the invitation email couldn't be sent. Use Resend Invitation on the student's page later.",
      data: result,
    });
  } catch (error) {
    res.status(409).json({
      success: false,
      message: error.message || "Invitation failed",
      data: null,
    });
  }
};

const activateStudent = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;
    const result = await activateStudentService({
      token,
      password,
      confirmPassword,
    });
    res.status(200).json({
      success: true,
      message: "Student activated successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Activation failed",
      data: null,
    });
  }
};

const getAllStudents = async (req, res) => {
  try {
    const { page, limit, search, status } = req.query;
    const result = await getAllStudentsService({ page, limit, search, status });
    return res.status(200).json({
      success: true,
      message: "Students fetched successfully.",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getSupporterStudents = async (req, res) => {
  try {
    const { candidateId } = req.query;
    const students = await getSupporterStudentsService({
      studentId: req.user.id,
      candidateId,
    });

    return res.status(200).json({
      success: true,
      message: "Supporter students fetched successfully.",
      data: students,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const getStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await getStudentService(id);
    return res.status(200).json({
      success: true,
      message: "Student details fetched successfully.",
      data: student,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const student = await updateStudentService(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Student details updated successfully.",
      data: student,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const id = req.user.id;
    const student = await getProfileService(id);
    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: {
        studentId: student._id,
        name: student.name,
        email: student.email,
        rollNo: student.rollNo,
        phone: student.phone,
        attendancePercentage: student.attendancePercentage,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch profile.",
      data: null,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { phone } = req.body;
    const id = req.user.id;
    const student = await updateProfileService(id, req.body.phone);
    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: { phone: student.phone },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update profile.",
      data: null,
    });
  }
};

const resendInvitation = async (req, res) => {
  try {
    const studentId = req.params.id;
    const teacherId = req.user.id;
    const student = await resendInvitaionService(studentId, teacherId);
    res.status(200).json({
      success: true,
      message: "Invite resent successfully",
      data: {
        studentId: student._id,
        name: student.name,
        email: student.email,
        status: student.status,
      },
    });
  } catch (error) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to resend invite.",
      data: null,
    });
  }
};

const suspendStudent = async (req, res) => {
  try {
    const student = await suspendStudentService(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Student suspended successfully.",
      data: student,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to suspend student.",
      data: null,
    });
  }
};

const reactivateStudent = async (req, res) => {
  try {
    const student = await reactivateStudentService(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Student reactivated successfully.",
      data: student,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to reactivate student.",
      data: null,
    });
  }
};

const deleteStudent = async (req, res) => {
  try {
    await deleteStudentService(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Student deleted.",
      data: null,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

export {
  deleteStudent,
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
};
