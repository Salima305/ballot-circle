import {
  getTeacherProfileService,
  updateTeacherProfileService,
} from "../services/teacherServices.js";

const getTeacherProfile = async (req, res) => {
  try {
    const profile = await getTeacherProfileService({
      teacherId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully.",
      data: profile,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

const updateTeacherProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    const profile = await updateTeacherProfileService({
      teacherId: req.user.id,
      name,
      phone,
      address,
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: profile,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};
export { getTeacherProfile, updateTeacherProfile };
