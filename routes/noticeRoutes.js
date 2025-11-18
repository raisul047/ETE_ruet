import express from "express";
import multer from "multer";
import Notice from "../models/noticeModel.js";
import path from "path";
import { auth, teacherOrAdmin } from "../middleware/auth.js";
import { fileURLToPath } from "url";
import { notifyStudentsOfNotice } from "../utils/notificationService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// PUBLIC ROUTES (no auth required)
// Get notices for a series created by admin (public endpoint)
router.get("/public/series/:series", async (req, res) => {
  try {
    const seriesNum = parseInt(req.params.series);
    if (Number.isNaN(seriesNum))
      return res.status(400).json({ error: "Invalid series" });

    // Find notices for the series and populate creator info
    const notices = await Notice.find({ series: seriesNum })
      .populate("createdBy", "role email")
      .populate("teacher", "email")
      .populate("course", "name")
      .sort({ createdAt: -1 });

    // Only return notices created by admin users
    const adminNotices = notices.filter(
      (n) => n.createdBy && n.createdBy.role === "admin"
    );
    res.json(adminNotices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Apply auth middleware to remaining routes
router.use(auth);

// File upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Store files in the public/uploads directory
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with original extension
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/zip",
    "text/plain",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

// Create notice (with file upload)
router.post("/", teacherOrAdmin, upload.single("file"), async (req, res) => {
  try {
    const { title, description, series, course, isGlobal } = req.body;

    // Validate required fields
    if (!title || !description) {
      return res
        .status(400)
        .json({ error: "Missing required fields: title and description" });
    }

    let finalSeries = series;

    // If not global and no series provided, try to get it from the course assignment
    if (isGlobal !== "true" && isGlobal !== true && !series && course) {
      try {
        // Import TeacherCourse model to find the assignment
        const TeacherCourse = (await import("../models/teacherCourseModel.js")).default;
        const assignment = await TeacherCourse.findOne({
          teacherId: req.user.userId,
          courseId: course
        });
        
        if (assignment) {
          finalSeries = assignment.series;
        } else {
          return res.status(400).json({ 
            error: "Course not assigned to you or series not found. Please select a course from your assignments." 
          });
        }
      } catch (error) {
        console.error("Error fetching course assignment:", error);
        return res.status(400).json({ 
          error: "Could not determine series for the course. Please ensure the course is assigned to you." 
        });
      }
    }

    // If still no series and not global, return error
    if (isGlobal !== "true" && isGlobal !== true && !finalSeries) {
      return res
        .status(400)
        .json({ error: "Missing required fields: series (or select global)" });
    }

    const notice = new Notice({
      title,
      description,
      series:
        isGlobal === "true" || isGlobal === true ? null : parseInt(finalSeries),
      isGlobal: isGlobal === "true" || isGlobal === true,
      teacher: req.user.role === "teacher" ? req.user.userId : undefined,
      course: course || undefined,
      createdBy: req.user.userId,
      fileUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
      fileType: req.file
        ? path.extname(req.file.filename).substring(1)
        : "none",
    });

    await notice.save();

    // Send email notifications to students
    const noticeData = {
      title: notice.title,
      description: notice.description,
      createdAt: notice.createdAt,
      fileUrl: notice.fileUrl,
    };

    // Trigger email notifications asynchronously (don't wait for completion)
    notifyStudentsOfNotice(noticeData, course, finalSeries).catch((error) => {
      console.error("Error sending notice notifications:", error);
    });

    res.status(201).json(notice);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Edit notice
router.put("/:id", teacherOrAdmin, upload.single("file"), async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }

    // Check if user has permission to edit
    if (
      req.user.role !== "admin" &&
      notice.createdBy.toString() !== req.user.userId
    ) {
      return res
        .status(403)
        .json({ error: "Not authorized to edit this notice" });
    }

    const update = {
      title: req.body.title,
      description: req.body.description,
      series: parseInt(req.body.series),
      updatedAt: new Date(),
    };

    if (req.file) {
      update.fileUrl = `/uploads/${req.file.filename}`;
      update.fileType = path.extname(req.file.filename).substring(1);
    }

    const updatedNotice = await Notice.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    );

    res.json(updatedNotice);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete notice
router.delete("/:id", teacherOrAdmin, async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }

    // Check if user has permission to delete
    if (
      req.user.role !== "admin" &&
      notice.createdBy.toString() !== req.user.userId
    ) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this notice" });
    }

    await Notice.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Notice deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get/filter notices
router.get("/", async (req, res) => {
  try {
    const { series, teacher, course, fileType } = req.query;
    const filter = {};

    // Apply filters
    if (series) filter.series = parseInt(series);
    if (teacher) filter.teacher = teacher;
    if (course) filter.course = course;
    if (fileType) filter.fileType = fileType;

    // If user is a teacher, only show their notices
    if (req.user.role === "teacher") {
      filter.teacher = req.user.userId;
    }

    const notices = await Notice.find(filter)
      .populate("teacher", "email")
      .populate("course", "name")
      .sort({ createdAt: -1 });

    res.json(notices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Access log (record access)
router.post("/:id/access", async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }

    // Log the access
    notice.accessLog.push({
      user: req.user.userId,
      accessedAt: new Date(),
    });

    await notice.save();
    res.status(200).json({ message: "Access logged successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Like a notice
router.post("/:id/like", async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }

    // Check if user already liked
    if (notice.likes.includes(req.user.userId)) {
      return res.status(400).json({ error: "Already liked this notice" });
    }

    notice.likes.push(req.user.userId);
    await notice.save();
    res.json({ message: "Notice liked", likes: notice.likes.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Unlike a notice
router.delete("/:id/like", async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }

    notice.likes = notice.likes.filter(
      (id) => id.toString() !== req.user.userId
    );
    await notice.save();
    res.json({ message: "Notice unliked", likes: notice.likes.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add comment to notice
router.post("/:id/comment", async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Comment text required" });
    }

    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }

    notice.comments.push({
      user: req.user.userId,
      text,
      createdAt: new Date(),
    });

    await notice.save();
    res
      .status(201)
      .json({ message: "Comment added", comments: notice.comments });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete comment from notice
router.delete("/:id/comment/:commentId", async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ error: "Notice not found" });
    }

    const comment = notice.comments.id(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    // Check if user owns the comment or is admin
    if (
      comment.user.toString() !== req.user.userId &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this comment" });
    }

    notice.comments.id(req.params.commentId).deleteOne();
    await notice.save();
    res.json({ message: "Comment deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get feed for a series (global + series-specific notices)
router.get("/feed/series/:series", async (req, res) => {
  try {
    const seriesNum = parseInt(req.params.series);
    if (Number.isNaN(seriesNum)) {
      return res.status(400).json({ error: "Invalid series" });
    }

    // Get all notices that are either global or specific to this series
    const notices = await Notice.find({
      $or: [{ isGlobal: true }, { series: seriesNum }],
    })
      .populate("createdBy", "role email")
      .populate("teacher", "email")
      .populate("course", "name")
      .populate("likes", "_id")
      .populate({
        path: "comments.user",
        select: "email role",
      })
      .sort({ createdAt: -1 });

    res.json(notices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
