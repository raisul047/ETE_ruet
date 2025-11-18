import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["admin", "teacher", "student"],
    required: true,
  },

  // Student-specific fields
  studentName: String,
  rollNumber: String,
  series: String,
  department: String,
  teacherId: String, // For teachers only
  teacherName: String,
  designation: String, // Lecturer / Assistant Professor / Associate Professor / Professor
  mobileNumber: String,

  // Shared profile fields
  profilePicture: String, // File path or URL
  bio: String,

  // Student-specific profile fields
  schoolName: String,
  collegeName: String,
  socialMedia: {
    twitter: String,
    linkedin: String,
    instagram: String,
    facebook: String,
  },
  timeline: [
    {
      postId: mongoose.Schema.Types.ObjectId,
      timestamp: Date,
    },
  ],
  achievements: [
    {
      title: String,
      description: String,
      type: String, // certificate, award, project, etc.
      date: Date,
      documentUrl: String,
    },
  ],

  // Teacher-specific profile fields
  fieldsOfInterest: [String],
  fieldsOfResearch: [String],
  scholarProfiles: {
    googleScholar: String,
    researchGate: String,
    linkedin: String,
    orcid: String,
  },
  publications: [
    {
      title: String,
      authors: [String],
      journal: String,
      year: Number,
      link: String,
      pdfUrl: String,
    },
  ],
  recentActivities: [
    {
      activity: String,
      date: Date,
      description: String,
    },
  ],

  // Email verification fields
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,

  // Password reset fields
  passwordResetOTP: String,
  passwordResetOTPExpires: Date,
  passwordResetToken: String,

  // Account creation timestamp
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("User", userSchema);
