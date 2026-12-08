import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ElectionCategory",
      required: true,
    },
    statement: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "draft",
        "collecting_supporters",
        "ready_for_review",
        "approved",
        "rejected",
        "withdrawn",
      ],
      default: "draft",
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    submittedForReviewAt: {
      type: Date,
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    rejectedAt: {
      type: Date,
      default: null,
    },
    withdrawnAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

candidateSchema.index({ studentId: 1, electionId: 1 }, { unique: true });

const Candidate = mongoose.model("Candidate", candidateSchema);

export default Candidate;
