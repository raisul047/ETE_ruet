import User from "../models/userModel.js";
import TeacherCourse from "../models/teacherCourseModel.js";
import {
  sendNoticeEmailNotification,
  sendRoutineUpdateEmailNotification,
} from "./emailService.js";

/**
 * Get student emails for a specific course and series
 */
export const getStudentEmailsByCourseAndSeries = async (courseId, series) => {
  try {
    // Find all students in the given series
    const students = await User.find({ role: "student", series: series })
      .select("email studentRoll series")
      .lean();

    if (!students || students.length === 0) {
      console.log(`⚠️ No students found for series ${series}`);
      return [];
    }

    const emails = students.map((student) => student.email);
    console.log(`✅ Found ${emails.length} students in series ${series}`);
    return emails;
  } catch (error) {
    console.error("Error fetching student emails:", error);
    return [];
  }
};

/**
 * Get student emails for all students in a series
 */
export const getStudentEmailsBySeries = async (series) => {
  try {
    const students = await User.find({
      role: "student",
      series: parseInt(series),
    })
      .select("email studentName series")
      .lean();

    if (!students || students.length === 0) {
      console.log(`⚠️ No students found for series ${series}`);
      return [];
    }

    const emails = students.map((student) => student.email);
    console.log(`✅ Found ${emails.length} students in series ${series}`);
    return emails;
  } catch (error) {
    console.error("Error fetching student emails by series:", error);
    return [];
  }
};

/**
 * Send notice notification to relevant students
 */
export const notifyStudentsOfNotice = async (noticeData, courseId, series) => {
  try {
    let studentEmails = [];

    if (noticeData.isGlobal) {
      // For global notices, notify all students
      const allStudents = await User.find({ role: "student" })
        .select("email")
        .lean();
      studentEmails = allStudents.map((s) => s.email);
      console.log(
        `📢 Global notice - notifying ${studentEmails.length} students`
      );
    } else if (courseId) {
      // For course-specific notices, find students enrolled in that course
      // Since we don't have an explicit enrollment model, we notify by series
      studentEmails = await getStudentEmailsBySeries(series);
      console.log(
        `📢 Course notice for series ${series} - notifying ${studentEmails.length} students`
      );
    } else if (series) {
      // Notify all students in a specific series
      studentEmails = await getStudentEmailsBySeries(series);
      console.log(
        `📢 Series notice - notifying ${studentEmails.length} students`
      );
    }

    if (studentEmails.length > 0) {
      const emailSent = await sendNoticeEmailNotification(
        studentEmails,
        noticeData
      );
      return emailSent;
    } else {
      console.log("⚠️ No students to notify for this notice");
      return false;
    }
  } catch (error) {
    console.error("Error notifying students of notice:", error);
    return false;
  }
};

/**
 * Send routine update notification to students
 */
export const notifyStudentsOfRoutineUpdate = async (
  teacherId,
  courseId,
  series,
  routineData
) => {
  try {
    let studentEmails = [];

    if (series) {
      // Notify all students in the series
      studentEmails = await getStudentEmailsBySeries(series);
      console.log(
        `📅 Routine update for series ${series} - notifying ${studentEmails.length} students`
      );
    } else if (courseId) {
      // Find teacher's course assignments and notify relevant students
      const assignments = await TeacherCourse.find({
        teacherId: teacherId,
        courseId: courseId,
      }).lean();

      for (const assignment of assignments) {
        const seriesStudents = await getStudentEmailsBySeries(
          assignment.series
        );
        studentEmails = [...studentEmails, ...seriesStudents];
      }
      console.log(
        `📅 Routine update for course - notifying ${studentEmails.length} students`
      );
    }

    // Remove duplicates
    studentEmails = [...new Set(studentEmails)];

    if (studentEmails.length > 0) {
      const emailSent = await sendRoutineUpdateEmailNotification(
        studentEmails,
        routineData
      );
      return emailSent;
    } else {
      console.log("⚠️ No students to notify for routine update");
      return false;
    }
  } catch (error) {
    console.error("Error notifying students of routine update:", error);
    return false;
  }
};

/**
 * Batch send notifications to multiple recipients
 */
export const sendBatchNotification = async (
  studentEmails,
  subject,
  htmlContent
) => {
  try {
    if (!studentEmails || studentEmails.length === 0) {
      console.log("⚠️ No student emails provided for batch notification");
      return false;
    }

    // Remove duplicates
    const uniqueEmails = [...new Set(studentEmails)];

    console.log(
      `📧 Sending batch notification to ${uniqueEmails.length} students`
    );
    // This will be implemented by the emailService
    return true;
  } catch (error) {
    console.error("Error sending batch notification:", error);
    return false;
  }
};

export default {
  getStudentEmailsByCourseAndSeries,
  getStudentEmailsBySeries,
  notifyStudentsOfNotice,
  notifyStudentsOfRoutineUpdate,
  sendBatchNotification,
};
