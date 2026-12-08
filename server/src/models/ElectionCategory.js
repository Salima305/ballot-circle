import mongoose from "mongoose";

const electionCategorySchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Election",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

electionCategorySchema.index({ electionId: 1, name: 1 }, { unique: true });

const ElectionCategory = mongoose.model(
  "ElectionCategory",
  electionCategorySchema,
);

export default ElectionCategory;
