import mongoose from "mongoose";

const studentInvitationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    usedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },
  },
  {
    timestamps: {
      createdAt: true,
    },
  },
);

const StudentInvitation = mongoose.model(
  "StudentInvitation",
  studentInvitationSchema,
);

export default StudentInvitation;
