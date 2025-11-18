import express from "express";
import Routine from "../models/routineModel.js";
import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import { auth } from "../middleware/auth.js";
import { notifyStudentsOfRoutineUpdate } from "../utils/notificationService.js";

const router = express.Router();

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// Get routine for a specific series
router.get("/series/:series", async (req, res) => {
  try {
    const { series } = req.params;
    const seriesNum = parseInt(series);

    if (![20, 21, 22, 23, 24].includes(seriesNum)) {
      return res.status(400).json({ error: "Invalid series number" });
    }

    const routine = await Routine.find({ series: seriesNum })
      .sort({ day: 1 })
      .lean();

    if (routine.length === 0) {
      return res
        .status(404)
        .json({ error: "No routine found for this series" });
    }

    res.json({
      series: seriesNum,
      routine,
      totalClasses: routine.reduce((sum, day) => sum + day.classes.length, 0),
    });
  } catch (error) {
    console.error("Error fetching routine:", error);
    res.status(500).json({ error: "Failed to fetch routine" });
  }
});

// Get routine for all series (admin view)
router.get("/all", async (req, res) => {
  try {
    const routine = await Routine.find().sort({ series: 1, day: 1 }).lean();

    res.json(routine);
  } catch (error) {
    console.error("Error fetching all routines:", error);
    res.status(500).json({ error: "Failed to fetch routines" });
  }
});

// Get routine for a specific day and series
router.get("/series/:series/day/:day", async (req, res) => {
  try {
    const { series, day } = req.params;
    const seriesNum = parseInt(series);

    const validDays = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"];
    if (!validDays.includes(day)) {
      return res.status(400).json({ error: "Invalid day" });
    }

    if (![20, 21, 22, 23, 24].includes(seriesNum)) {
      return res.status(400).json({ error: "Invalid series number" });
    }

    const routine = await Routine.findOne({
      series: seriesNum,
      day: day,
    }).lean();

    if (!routine) {
      return res
        .status(404)
        .json({ error: "No classes found for this day and series" });
    }

    res.json(routine);
  } catch (error) {
    console.error("Error fetching day routine:", error);
    res.status(500).json({ error: "Failed to fetch routine" });
  }
});

// Create/Update routine (Admin only)
router.post("/", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const { series, day, classes } = req.body;

    if (!series || !day || !classes) {
      return res
        .status(400)
        .json({ error: "Missing required fields: series, day, classes" });
    }

    const routine = await Routine.findOneAndUpdate(
      { series, day },
      { series, day, classes, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    res.json({
      message: "Routine saved successfully",
      routine,
    });
  } catch (error) {
    console.error("Error saving routine:", error);
    res.status(500).json({ error: "Failed to save routine" });
  }
});

// Delete routine entry (Admin only)
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const routine = await Routine.findByIdAndDelete(req.params.id);

    if (!routine) {
      return res.status(404).json({ error: "Routine not found" });
    }

    res.json({ message: "Routine deleted successfully" });
  } catch (error) {
    console.error("Error deleting routine:", error);
    res.status(500).json({ error: "Failed to delete routine" });
  }
});

// Bulk insert routines (Admin only) - for initial data load
router.post("/bulk", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const { routines } = req.body;

    if (!Array.isArray(routines) || routines.length === 0) {
      return res.status(400).json({ error: "routines array is required" });
    }

    // Delete existing routines for the series being uploaded
    const seriesToDelete = [...new Set(routines.map((r) => r.series))];
    await Routine.deleteMany({ series: { $in: seriesToDelete } });

    // Insert new routines
    const inserted = await Routine.insertMany(routines);

    res.json({
      message: `${inserted.length} routine entries created successfully`,
      count: inserted.length,
    });
  } catch (error) {
    console.error("Error bulk inserting routines:", error);
    res.status(500).json({ error: "Failed to bulk insert routines" });
  }
});

// Get routine statistics (Admin only)
router.get("/stats", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const stats = await Routine.aggregate([
      {
        $group: {
          _id: "$series",
          days: { $sum: 1 },
          totalClasses: { $sum: { $size: "$classes" } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      seriesCount: stats.length,
      stats,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
});

// Admin: Get all routine data with counts
router.get("/admin/overview", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const totalRoutines = await Routine.countDocuments();
    const totalClasses = await Routine.aggregate([
      {
        $group: {
          _id: null,
          totalClasses: { $sum: { $size: "$classes" } },
        },
      },
    ]);

    res.json({
      totalRoutines,
      totalClasses: totalClasses[0]?.totalClasses || 0,
      lastUpdated: new Date(),
    });
  } catch (error) {
    console.error("Error fetching routine overview:", error);
    res.status(500).json({ error: "Failed to fetch routine overview" });
  }
});

// Admin: Clear all routine data
router.delete("/admin/clear-all", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const deletedCount = await Routine.deleteMany({});

    res.json({
      message: "All routine data cleared successfully",
      deletedCount: deletedCount.deletedCount,
    });
  } catch (error) {
    console.error("Error clearing routine data:", error);
    res.status(500).json({ error: "Failed to clear routine data" });
  }
});

// Teacher: Get their assigned routine slots
router.get("/teacher/slots", auth, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ error: "Teacher access required" });
    }

    const routines = await Routine.find({
      "classes.teacher": req.user.userId,
    }).lean();

    const teacherSlots = [];
    routines.forEach((routine) => {
      routine.classes.forEach((cls) => {
        if (cls.teacher === req.user.userId) {
          teacherSlots.push({
            routineId: routine._id,
            series: routine.series,
            day: routine.day,
            class: cls,
          });
        }
      });
    });

    res.json({
      message: "Teacher routine slots",
      count: teacherSlots.length,
      slots: teacherSlots,
    });
  } catch (error) {
    console.error("Error fetching teacher routine slots:", error);
    res.status(500).json({ error: "Failed to fetch routine slots" });
  }
});

// Teacher: Update their specific class slot
router.put(
  "/teacher/update-slot/:routineId/:slotIndex",
  auth,
  async (req, res) => {
    try {
      if (req.user.role !== "teacher") {
        return res.status(403).json({ error: "Teacher access required" });
      }

      const { routineId, slotIndex } = req.params;
      const { room, classCode, courseName, time } = req.body;

      const routine = await Routine.findById(routineId);
      if (!routine) {
        return res.status(404).json({ error: "Routine not found" });
      }

      const slot = routine.classes[slotIndex];
      if (!slot || slot.teacher.toString() !== req.user.userId) {
        return res
          .status(403)
          .json({ error: "Not authorized to update this slot" });
      }

      // Update slot information
      if (room !== undefined) slot.room = room;
      if (classCode !== undefined) slot.classCode = classCode;
      if (courseName !== undefined) slot.courseName = courseName;
      if (time !== undefined) slot.time = time;

      slot.updatedAt = new Date();

      await routine.save();

      // Send notification to students
      const notificationData = {
        series: routine.series,
        day: routine.day,
        course: slot.courseName || slot.classCode,
        teacher: `${req.user.teacherName || "Teacher"}`,
        time: slot.time,
        room: slot.room,
      };

      notifyStudentsOfRoutineUpdate(
        req.user.userId,
        null,
        routine.series,
        notificationData
      ).catch((error) => {
        console.error("Error sending routine update notifications:", error);
      });

      res.json({
        message: "Routine slot updated successfully and students notified",
        routine,
      });
    } catch (error) {
      console.error("Error updating routine slot:", error);
      res.status(500).json({ error: "Failed to update routine slot" });
    }
  }
);

// Admin: Notify all students of routine changes
router.post("/notify-students/:series", auth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const { series } = req.params;
    const seriesNum = parseInt(series);

    if (![20, 21, 22, 23, 24].includes(seriesNum)) {
      return res.status(400).json({ error: "Invalid series number" });
    }

    const notificationData = {
      series: seriesNum,
      message: req.body.message || "The class routine has been updated",
    };

    const notified = await notifyStudentsOfRoutineUpdate(
      null,
      null,
      seriesNum,
      notificationData
    );

    res.json({
      message: "Routine update notifications sent",
      notified,
    });
  } catch (error) {
    console.error("Error sending routine notifications:", error);
    res.status(500).json({ error: "Failed to send notifications" });
  }
});

export default router;
