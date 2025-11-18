import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import { auth } from "../middleware/auth.js";
import {
  sendAccountCreationEmail,
  sendPasswordResetOTP,
} from "../utils/emailService.js";
import {
  generateOTP,
  getOTPExpiryTime,
  isOTPExpired,
} from "../utils/otpService.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const router = express.Router();

// Setup multer for file uploads
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, "..", "public", "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// ===== EXISTING ENDPOINTS =====

// Check if admin exists
router.get("/checkAdmin", async (req, res) => {
  try {
    const admin = await User.findOne({ role: "admin" });
    res.status(200).json({ adminExists: admin ? true : false });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create admin (for first-time setup) - with email confirmation
router.post("/createAdmin", async (req, res) => {
  const { adminEmail, adminPassword } = req.body;

  try {
    // Validate inputs
    if (!adminEmail || !adminPassword) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(adminEmail)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Create admin user
    const admin = new User({
      email: adminEmail.toLowerCase(),
      password: hashedPassword,
      role: "admin",
      isEmailVerified: true, // Admin is auto-verified
    });

    await admin.save();

    // Send confirmation email
    await sendAccountCreationEmail(adminEmail, "admin", "Admin");

    res.status(200).json({
      message: "Admin account created successfully",
      email: adminEmail,
    });
  } catch (error) {
    console.error("Error creating admin:", error);
    res.status(500).json({ error: error.message });
  }
});

// Create teacher (admin action) - with email confirmation
router.post("/createTeacher", async (req, res) => {
  const {
    email,
    password,
    teacherName,
    designation,
    teacherId,
    mobileNumber,
    bio,
    profilePicture,
    fieldsOfInterest,
    fieldsOfResearch,
    scholarProfiles,
  } = req.body;

  try {
    // Validate inputs
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create teacher with all provided information
    const teacher = new User({
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "teacher",
      teacherName: teacherName || "",
      teacherId: teacherId || "",
      designation: designation || "",
      mobileNumber: mobileNumber || "",
      bio: bio || "",
      profilePicture: profilePicture || "",
      fieldsOfInterest: fieldsOfInterest || [],
      fieldsOfResearch: fieldsOfResearch || [],
      scholarProfiles: scholarProfiles || {},
      isEmailVerified: true, // Auto-verified for admin-created accounts
    });

    await teacher.save();

    // Send confirmation email
    await sendAccountCreationEmail(
      email,
      "teacher",
      teacherName || teacherId || "Teacher"
    );

    res.status(200).json({
      message: "Teacher account created successfully",
      email: email,
    });
  } catch (error) {
    console.error("Error creating teacher:", error);
    res.status(500).json({ error: error.message });
  }
});

// Create student (admin action) - with email confirmation
router.post("/createStudent", async (req, res) => {
  const {
    email,
    password,
    studentName,
    rollNumber,
    series,
    department,
    bio,
    profilePicture,
    schoolName,
    collegeName,
    socialMedia,
  } = req.body;

  try {
    // Validate inputs
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create student with all provided information
    const student = new User({
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "student",
      studentName: studentName || "",
      rollNumber: rollNumber || "",
      series: series || "",
      department: department || "",
      bio: bio || "",
      profilePicture: profilePicture || "",
      schoolName: schoolName || "",
      collegeName: collegeName || "",
      socialMedia: socialMedia || {},
      isEmailVerified: true, // Auto-verified for admin-created accounts
    });

    await student.save();

    // Send confirmation email
    await sendAccountCreationEmail(
      email,
      "student",
      studentName || rollNumber || "Student"
    );

    res.status(200).json({
      message: "Student account created successfully",
      email: email,
    });
  } catch (error) {
    console.error("Error creating student:", error);
    res.status(500).json({ error: error.message });
  }
});

// ===== NEW: Request Password Reset (Step 1) =====
router.post("/requestPasswordReset", async (req, res) => {
  const { email } = req.body;

  try {
    // Validate email
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Don't reveal if email exists or not (security best practice)
      return res.status(200).json({
        message: "If email exists, OTP has been sent",
      });
    }

    // Generate OTP and expiry time
    const otp = generateOTP();
    const expiryTime = getOTPExpiryTime();

    // Save OTP to database
    user.passwordResetOTP = otp;
    user.passwordResetOTPExpires = expiryTime;
    await user.save();

    // Send OTP via email
    await sendPasswordResetOTP(email, otp);

    res.status(200).json({
      message: "OTP sent to email",
      email: email,
    });
  } catch (error) {
    console.error("Error in password reset request:", error);
    res.status(500).json({ error: error.message });
  }
});

// ===== NEW: Verify OTP and Reset Password (Step 2) =====
router.post("/resetPassword", async (req, res) => {
  const { email, otp, newPassword, confirmPassword } = req.body;

  try {
    // Validate inputs
    if (!email || !otp || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // Validate password strength
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Check if OTP exists
    if (!user.passwordResetOTP) {
      return res
        .status(400)
        .json({ message: "No OTP found. Request a new one." });
    }

    // Check if OTP is expired
    if (isOTPExpired(user.passwordResetOTPExpires)) {
      user.passwordResetOTP = null;
      user.passwordResetOTPExpires = null;
      await user.save();
      return res
        .status(400)
        .json({ message: "OTP has expired. Request a new one." });
    }

    // Verify OTP
    if (user.passwordResetOTP !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear OTP
    user.password = hashedPassword;
    user.passwordResetOTP = null;
    user.passwordResetOTPExpires = null;
    await user.save();

    res.status(200).json({
      message:
        "Password reset successfully. Please login with your new password.",
    });
  } catch (error) {
    console.error("Error in password reset:", error);
    res.status(500).json({ error: error.message });
  }
});

// ===== EXISTING: Login Route =====
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // Validate inputs
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || process.env.SECRET_KEY || "your_secret_key",
      { expiresIn: "24h" }
    );

    res.status(200).json({
      token,
      role: user.role,
      email: user.email,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ error: error.message });
  }
});

// ===== PROFILE UPDATE ENDPOINTS (After Login) =====

// Update student profile
router.post("/updateStudentProfile", auth, upload.single("profilePicture"), async (req, res) => {
  try {
    const userId = req.user.userId;
    const body = req.body || {};
    const {
      bio,
      schoolName,
      collegeName,
      socialMedia,
      rollNumber,
      achievements,
      timeline,
    } = body;

    const user = await User.findById(userId);
    if (!user || user.role !== "student") {
      return res.status(400).json({ message: "Student not found" });
    }

    // Update basic profile fields
    if (bio !== undefined && bio !== null) user.bio = bio;
    if (schoolName !== undefined && schoolName !== null)
      user.schoolName = schoolName;
    if (collegeName !== undefined && collegeName !== null)
      user.collegeName = collegeName;
    if (rollNumber !== undefined) {
      user.rollNumber = rollNumber;
    }

    // Handle profile picture upload
    if (req.file) {
      // Delete old file if exists
      if (user.profilePicture) {
        const oldFilePath = path.join(uploadDir, user.profilePicture);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      user.profilePicture = req.file.filename;
    }

    // Handle social media - parse if it's a JSON string or keep as is
    if (socialMedia !== undefined && socialMedia !== null) {
      if (typeof socialMedia === "string") {
        try {
          user.socialMedia = JSON.parse(socialMedia);
        } catch (e) {
          user.socialMedia = socialMedia;
        }
      } else {
        user.socialMedia = socialMedia;
      }
    }

    // Handle achievements array
    if (achievements !== undefined && achievements !== null) {
      if (typeof achievements === "string") {
        try {
          user.achievements = JSON.parse(achievements);
        } catch (e) {
          user.achievements = [];
        }
      } else if (Array.isArray(achievements)) {
        user.achievements = achievements;
      }
    }

    // Handle timeline array
    if (timeline !== undefined && timeline !== null) {
      if (typeof timeline === "string") {
        try {
          user.timeline = JSON.parse(timeline);
        } catch (e) {
          user.timeline = [];
        }
      } else if (Array.isArray(timeline)) {
        user.timeline = timeline;
      }
    }

    await user.save();

    res.status(200).json({
      message: "Student profile updated successfully",
      user: {
        email: user.email,
        studentName: user.studentName,
        rollNumber: user.rollNumber,
        bio: user.bio,
        schoolName: user.schoolName,
        collegeName: user.collegeName,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    console.error("Error updating student profile:", error);
    res.status(500).json({ error: error.message });
  }
});

// Update teacher profile
router.post("/updateTeacherProfile", auth, upload.single("profilePicture"), async (req, res) => {
  try {
    const userId = req.user.userId;
    const body = req.body || {};
    const {
      bio,
      fieldsOfInterest,
      researchFields,
      scholarProfiles,
      publications,
      recentActivities,
    } = body;

    const user = await User.findById(userId);
    if (!user || user.role !== "teacher") {
      return res.status(400).json({ message: "Teacher not found" });
    }

    // Update basic profile fields
    if (bio !== undefined && bio !== null) user.bio = bio;

    // Handle profile picture upload
    if (req.file) {
      // Delete old file if exists
      if (user.profilePicture) {
        const oldFilePath = path.join(uploadDir, user.profilePicture);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      user.profilePicture = req.file.filename;
    }

    // Handle fields of interest - parse if it's a JSON string
    if (fieldsOfInterest !== undefined && fieldsOfInterest !== null) {
      if (typeof fieldsOfInterest === "string") {
        try {
          user.fieldsOfInterest = JSON.parse(fieldsOfInterest);
        } catch (e) {
          // Try splitting by comma
          user.fieldsOfInterest = fieldsOfInterest
            .split(",")
            .map((f) => f.trim())
            .filter((f) => f);
        }
      } else if (Array.isArray(fieldsOfInterest)) {
        user.fieldsOfInterest = fieldsOfInterest;
      }
    }

    // Handle research fields
    if (researchFields !== undefined && researchFields !== null) {
      if (typeof researchFields === "string") {
        try {
          user.researchFields = JSON.parse(researchFields);
        } catch (e) {
          user.researchFields = researchFields
            .split(",")
            .map((f) => f.trim())
            .filter((f) => f);
        }
      } else if (Array.isArray(researchFields)) {
        user.researchFields = researchFields;
      }
    }

    // Handle scholar profiles
    if (scholarProfiles !== undefined && scholarProfiles !== null) {
      if (typeof scholarProfiles === "string") {
        try {
          user.scholarProfiles = JSON.parse(scholarProfiles);
        } catch (e) {
          user.scholarProfiles = scholarProfiles;
        }
      } else {
        user.scholarProfiles = scholarProfiles;
      }
    }

    // Handle publications array
    if (publications !== undefined && publications !== null) {
      if (typeof publications === "string") {
        try {
          user.publications = JSON.parse(publications);
        } catch (e) {
          user.publications = [];
        }
      } else if (Array.isArray(publications)) {
        user.publications = publications;
      }
    }

    // Handle recent activities array
    if (recentActivities !== undefined && recentActivities !== null) {
      if (typeof recentActivities === "string") {
        try {
          user.recentActivities = JSON.parse(recentActivities);
        } catch (e) {
          user.recentActivities = [];
        }
      } else if (Array.isArray(recentActivities)) {
        user.recentActivities = recentActivities;
      }
    }

    await user.save();

    res.status(200).json({
      message: "Teacher profile updated successfully",
      user: {
        email: user.email,
        teacherName: user.teacherName,
        bio: user.bio,
        fieldsOfInterest: user.fieldsOfInterest,
        researchFields: user.researchFields,
        profilePicture: user.profilePicture,
      },
    });
  } catch (error) {
    console.error("Error updating teacher profile:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get student profile
router.get("/student-profile", auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    if (!user || user.role !== "student") {
      return res.status(400).json({ message: "Student not found" });
    }

    res.status(200).json({
      _id: user._id,
      studentName: user.studentName || "",
      email: user.email || "",
      rollNumber: user.rollNumber || "",
      series: user.series || "",
      bio: user.bio || "",
      schoolName: user.schoolName || "",
      collegeName: user.collegeName || "",
      socialMedia: user.socialMedia || {},
      profilePicture: user.profilePicture || "",
    });
  } catch (error) {
    console.error("Error fetching student profile:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get teacher profile
router.get("/teacher-profile", auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    if (!user || user.role !== "teacher") {
      return res.status(400).json({ message: "Teacher not found" });
    }

    res.status(200).json({
      _id: user._id,
      teacherName: user.teacherName || "",
      email: user.email || "",
      designation: user.designation || "",
      bio: user.bio || "",
      fieldsOfInterest: user.fieldsOfInterest || [],
      researchFields: user.researchFields || [],
      scholarProfiles: user.scholarProfiles || {},
      publications: user.publications || [],
      profilePicture: user.profilePicture || "",
    });
  } catch (error) {
    console.error("Error fetching teacher profile:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
