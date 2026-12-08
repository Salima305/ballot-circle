import mongoose from "mongoose";

const voteSchema = new mongoose.Schema(
  {
    voterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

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
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ElectionCategory",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

voteSchema.index(
  {
    voterId: 1,
    electionId: 1,
    categoryId: 1,
  },
  {
    unique: true,
  },
);
const Vote = mongoose.model("Vote", voteSchema);

export default Vote;
