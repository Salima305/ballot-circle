import mongoose from "mongoose";

const electionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    className: {
      type: String,
      required: true,
      trim: true,
    },

    academicYear: {
      type: String,
      required: true,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },

    candidateApplicationStart: {
      type: Date,
      required: true,
    },
    candidateApplicationEnd: {
      type: Date,
      required: true,
    },

    votingStart: {
      type: Date,
      required: true,
    },
    votingEnd: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "draft",
        "application_open",
        "review",
        "voting_open",
        "closed",
        "cancelled",
      ],
      default: "draft",
    },

    requiredSupporterCount: {
      type: Number,
      default: 2,
      min: 1,
    },

    eligibilityPolicy: {
      minAttendancePercentage: {
        type: Number,
        default: 80,
        min: 0,
        max: 100,
      },
    },

    closedAt: {
      type: Date,
      default: null,
    },
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      default: null,
    },

    // How many students could vote, counted at the moment voting closed.
    eligibleVoterCount: {
      type: Number,
      default: null,
    },

    // Set when the teacher publishes the results to students.
    resultsPublishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Election = mongoose.model("Election", electionSchema);

export default Election;
