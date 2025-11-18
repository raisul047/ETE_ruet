import express from 'express';
import Course from '../models/courseModel.js';
import TeacherCourse from '../models/teacherCourseModel.js';
import User from '../models/userModel.js';

const router = express.Router();

// Get all courses
router.get('/courses', async (req, res) => {
    try {
        const courses = await Course.find();
        res.json(courses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create a new course
router.post('/courses', async (req, res) => {
    try {
        const course = new Course(req.body);
        await course.save();
        res.status(201).json(course);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get all teachers
router.get('/teachers', async (req, res) => {
    try {
        const teachers = await User.find({ role: 'teacher' }).select('-password');
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get teacher's courses
router.get('/teacher-courses/:teacherId', async (req, res) => {
    try {
        const assignments = await TeacherCourse.find({ teacherId: req.params.teacherId })
            .populate('courseId')
            .populate('teacherId', '-password');
        res.json(assignments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Assign course to teacher
router.post('/assign-course', async (req, res) => {
    try {
        const { teacherId, courseId, semester, series, academicYear } = req.body;

        // Validate required fields
        if (!teacherId || !teacherId.trim()) {
            return res.status(400).json({ error: 'Teacher ID is required' });
        }
        if (!courseId || !courseId.trim()) {
            return res.status(400).json({ error: 'Course is required' });
        }
        if (!semester) {
            return res.status(400).json({ error: 'Semester is required' });
        }
        if (!series) {
            return res.status(400).json({ error: 'Series is required' });
        }
        if (!academicYear || !academicYear.trim()) {
            return res.status(400).json({ error: 'Academic year is required' });
        }

        // Verify teacher exists and is a teacher
        const teacher = await User.findOne({ _id: teacherId, role: 'teacher' });
        if (!teacher) {
            return res.status(400).json({ error: 'Teacher not found' });
        }

        // Verify course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(400).json({ error: 'Course not found' });
        }

        // Create assignment
        const assignment = new TeacherCourse({
            teacherId,
            courseId,
            semester,
            series,
            academicYear
        });

        await assignment.save();
        
        // Populate and return the assignment
        const populatedAssignment = await TeacherCourse.findById(assignment._id)
            .populate('courseId')
            .populate('teacherId', '-password');
            
        res.status(201).json(populatedAssignment);
    } catch (error) {
        // Handle unique constraint violations
        if (error.code === 11000) {
            res.status(400).json({ error: 'This course is already assigned for this semester/series' });
        } else {
            res.status(400).json({ error: error.message });
        }
    }
});

// Remove course assignment
router.delete('/teacher-courses/:id', async (req, res) => {
    try {
        await TeacherCourse.findByIdAndDelete(req.params.id);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;