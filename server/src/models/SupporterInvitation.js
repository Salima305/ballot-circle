import mongoose from "mongoose";

const supporterInvitationSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },

    supporterStudentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Declined", "Cancelled"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  },
);

supporterInvitationSchema.index(
  { candidateId: 1, supporterStudentId: 1 },
  { unique: true },
);

supporterInvitationSchema.index(
  { electionId: 1, supporterStudentId: 1 },
  { unique: true, partialFilterExpression: { status: "Accepted" } },
);

const supporterInvitation = mongoose.model(
  "SupporterInvitation",
  supporterInvitationSchema,
);

export default supporterInvitation;
