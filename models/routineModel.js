import mongoose from "mongoose";

const routineSchema = new mongoose.Schema(
  {
    series: {
      type: Number,
      required: true,
      enum: [20, 21, 22, 23, 24],
    },
    day: {
      type: String,
      required: true,
      enum: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
    },
    classes: [
      {
        periodStart: {
          type: Number,
          required: true,
          min: 1,
          max: 11,
          description: "Starting period: 1=1st, 2=2nd, ..., 11=9th",
        },
        periodEnd: {
          type: Number,
          required: true,
          min: 1,
          max: 11,
          description:
            "Ending period (inclusive): for single class, same as periodStart",
        },
        courseCode: {
          type: String,
          required: true,
        },
        courseName: {
          type: String,
          required: true,
        },
        teachers: [
          {
            initial: String,
            fullName: String,
          },
        ],
        room: String,
        type: {
          type: String,
          enum: ["Theory", "Lab", "Seminar", "Project"],
          default: "Theory",
        },
      },
    ],
    effectiveFrom: {
      type: Date,
      default: new Date("2025-11-15"),
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound index for unique day+series combination
routineSchema.index({ series: 1, day: 1 }, { unique: true });

export default mongoose.model("Routine", routineSchema);
