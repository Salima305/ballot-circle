import Teacher from "../models/Teacher.js";

const getTeacherProfileService = async ({ teacherId }) => {
  const teacher = await Teacher.findById(teacherId).select(
    "_id name email phone address",
  );

  if (!teacher) {
    throw new Error("Teacher not found");
  }

  return {
    teacherId: teacher._id,
    name: teacher.name,
    email: teacher.email,
    phone: teacher.phone || "",
    address: teacher.address || "",
  };
};

const updateTeacherProfileService = async ({
  teacherId,
  name,
  phone,
  address,
}) => {
  const teacher = await Teacher.findById(teacherId);

  if (!teacher) {
    throw new Error("Teacher not found");
  }

  teacher.name = name.trim();
  teacher.phone = phone?.trim() || "";
  teacher.address = address?.trim() || "";

  await teacher.save();

  return {
    teacherId: teacher._id,
    name: teacher.name,
    email: teacher.email,
    phone: teacher.phone || "",
    address: teacher.address || "",
  };
};

export { getTeacherProfileService, updateTeacherProfileService };
