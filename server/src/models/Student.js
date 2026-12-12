import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
    },
    rollNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    attendancePercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    role: {
      type: String,
      enum: ["Student"],
      default: "Student",
    },

    status: {
      type: String,
      enum: ["active", "invited", "suspended"],
      default: "invited",
    },
    activatedAt: {
      type: Date,
      default: null,
    },

    // Id of the student's current kiosk session (null = none). A kiosk token
    // only works while it matches, so clearing it ends that token at once.
    // select: false keeps it out of normal queries and API responses.
    kioskSessionId: {
      type: String,
      default: null,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
