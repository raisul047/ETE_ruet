import mongoose from "mongoose";

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  fileUrl: String, // Path or URL to uploaded file
  fileName: String, // Original file name
  fileType: {
    type: String,
    enum: ["image", "pdf", "zip", "docx", "pptx", "text", "none"],
  },
  series: { type: Number },
  isGlobal: { type: Boolean, default: false },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  comments: [
    {
      _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      text: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  accessLog: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      accessedAt: Date,
    },
  ],
});

export default mongoose.model("Notice", noticeSchema);
