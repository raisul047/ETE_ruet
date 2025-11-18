import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Course from './models/courseModel.js';

dotenv.config();

// Map semester text to numbers
const semesterMap = {
  '1st Year Odd': 1,
  '1st Year Even': 2,
  '2nd Year Odd': 3,
  '2nd Year Even': 4,
  '3rd Year Odd': 5,
  '3rd Year Even': 6,
  '4th Year Odd': 7,
  '4th Year Even': 8,
  'Elective I': 5,
  'Elective II': 7,
  'Elective III': 8
};

// All courses data
const coursesData = [
  // 1st Year Odd
  { courseCode: 'ETE 1110', name: 'Engineering Graphics and Design', type: 'theory', semester: 1, series: 1, credits: 3 },
  { courseCode: 'ETE 1111', name: 'Electrical Circuit Theory', type: 'theory', semester: 1, series: 1, credits: 3 },
  { courseCode: 'ETE 1112', name: 'Computer Fundamentals and Programming with C', type: 'theory', semester: 1, series: 1, credits: 3 },
  { courseCode: 'ETE 1113', name: 'Session Based on ETE 1111', type: 'sessional', semester: 1, series: 1, credits: 1.5 },
  { courseCode: 'ETE 1114', name: 'Session Based on ETE 1113', type: 'sessional', semester: 1, series: 1, credits: 1.5 },
  { courseCode: 'Phy 1115', name: 'Physics', type: 'theory', semester: 1, series: 1, credits: 3 },
  { courseCode: 'Math 1115', name: 'Calculus and Differential Equations', type: 'theory', semester: 1, series: 1, credits: 3 },
  { courseCode: 'Hum 1115', name: 'Communicative English', type: 'theory', semester: 1, series: 1, credits: 3 },
  { courseCode: 'Hum 1116', name: 'English Language Lab', type: 'sessional', semester: 1, series: 1, credits: 1.5 },
  
  // 1st Year Even
  { courseCode: 'ETE 1211', name: 'Analog Electronics-I', type: 'theory', semester: 2, series: 1, credits: 3 },
  { courseCode: 'ETE 1212', name: 'Session Based on ETE 1211', type: 'sessional', semester: 2, series: 1, credits: 1.5 },
  { courseCode: 'ETE 1213', name: 'Digital Electronics', type: 'theory', semester: 2, series: 1, credits: 3 },
  { courseCode: 'ETE 1214', name: 'Session Based on ETE 1213', type: 'sessional', semester: 2, series: 1, credits: 1.5 },
  { courseCode: 'EEE 1253', name: 'Electrical Machine', type: 'theory', semester: 2, series: 1, credits: 3 },
  { courseCode: 'EEE 1254', name: 'Session Based on EEE 1253', type: 'sessional', semester: 2, series: 1, credits: 1.5 },
  { courseCode: 'Math 1215', name: 'Linear Algebra & Three-Dimensional Geometry', type: 'theory', semester: 2, series: 1, credits: 3 },
  { courseCode: 'Hum 1215', name: 'Financial Accounts & Economic Analysis', type: 'theory', semester: 2, series: 1, credits: 3 },
  
  // 2nd Year Odd
  { courseCode: 'ETE 2110', name: 'Electronic Circuit Design and Simulation Lab', type: 'sessional', semester: 3, series: 2, credits: 1.5 },
  { courseCode: 'ETE 2111', name: 'Analog Electronics-II', type: 'theory', semester: 3, series: 2, credits: 3 },
  { courseCode: 'ETE 2112', name: 'Session Based on ETE 2111', type: 'sessional', semester: 3, series: 2, credits: 1.5 },
  { courseCode: 'ETE 2113', name: 'Analog Communication', type: 'theory', semester: 3, series: 2, credits: 3 },
  { courseCode: 'ETE 2114', name: 'Session Based on ETE 2113', type: 'sessional', semester: 3, series: 2, credits: 1.5 },
  { courseCode: 'ETE 2115', name: 'Signal and System', type: 'theory', semester: 3, series: 2, credits: 3 },
  { courseCode: 'ETE 2116', name: 'Session Based on ETE 2115', type: 'sessional', semester: 3, series: 2, credits: 1.5 },
  { courseCode: 'CSE 2153', name: 'Data Structure and Algorithm', type: 'theory', semester: 3, series: 2, credits: 3 },
  { courseCode: 'Math 2115', name: 'Complex Variable and Statistical Analysis', type: 'theory', semester: 3, series: 2, credits: 3 },
  
  // 2nd Year Even
  { courseCode: 'ETE 2200', name: 'Project Design and Development-I', type: 'theory', semester: 4, series: 2, credits: 3 },
  { courseCode: 'ETE 2211', name: 'Power Electronics', type: 'theory', semester: 4, series: 2, credits: 3 },
  { courseCode: 'ETE 2212', name: 'Session Based on ETE 2211', type: 'sessional', semester: 4, series: 2, credits: 1.5 },
  { courseCode: 'ETE 2213', name: 'EM Fields and Waves', type: 'theory', semester: 4, series: 2, credits: 3 },
  { courseCode: 'CSE 2253', name: 'Database Management System', type: 'theory', semester: 4, series: 2, credits: 3 },
  { courseCode: 'CSE 2254', name: 'Session Based on CSE 2253', type: 'sessional', semester: 4, series: 2, credits: 1.5 },
  
  // 3rd Year Odd
  { courseCode: 'ETE 3111', name: 'Digital Communication', type: 'theory', semester: 5, series: 3, credits: 3 },
  { courseCode: 'ETE 3112', name: 'Session Based on ETE 3111', type: 'sessional', semester: 5, series: 3, credits: 1.5 },
  { courseCode: 'ETE 3113', name: 'Microwave Engineering', type: 'theory', semester: 5, series: 3, credits: 3 },
  { courseCode: 'ETE 3114', name: 'Session Based on ETE 3113', type: 'sessional', semester: 5, series: 3, credits: 1.5 },
  { courseCode: 'ETE 3115', name: 'Numerical Methods in Engineering', type: 'theory', semester: 5, series: 3, credits: 3 },
  { courseCode: 'ETE 3116', name: 'Session Based on ETE 3115', type: 'sessional', semester: 5, series: 3, credits: 1.5 },
  { courseCode: 'ETE 3117', name: 'Control System', type: 'theory', semester: 5, series: 3, credits: 3 },
  { courseCode: 'ETE 3118', name: 'Session Based on ETE 3117', type: 'sessional', semester: 5, series: 3, credits: 1.5 },
  { courseCode: 'EEE 3153', name: 'Power System', type: 'theory', semester: 5, series: 3, credits: 3 },
  { courseCode: 'CSE 3154', name: 'Web Programming', type: 'theory', semester: 5, series: 3, credits: 3 },
  
  // 3rd Year Even
  { courseCode: 'ETE 3200', name: 'Project Design and Development-II', type: 'theory', semester: 6, series: 3, credits: 3 },
  { courseCode: 'ETE 3211', name: 'Fiber Optic Communication', type: 'theory', semester: 6, series: 3, credits: 3 },
  { courseCode: 'ETE 3212', name: 'Session Based on ETE 3211', type: 'sessional', semester: 6, series: 3, credits: 1.5 },
  { courseCode: 'ETE 3213', name: 'Antennas and Propagation', type: 'theory', semester: 6, series: 3, credits: 3 },
  { courseCode: 'ETE 3214', name: 'Session Based on ETE 3213', type: 'sessional', semester: 6, series: 3, credits: 1.5 },
  { courseCode: 'ETE 3215', name: 'Digital Signal Processing', type: 'theory', semester: 6, series: 3, credits: 3 },
  
  // 4th Year Odd
  { courseCode: 'ETE 4100', name: 'Project and Thesis', type: 'theory', semester: 7, series: 4, credits: 6 },
  { courseCode: 'ETE 4111', name: 'Wireless and Mobile Communications', type: 'theory', semester: 7, series: 4, credits: 3 },
  { courseCode: 'ETE 4112', name: 'Session Based on ETE 4111', type: 'sessional', semester: 7, series: 4, credits: 1.5 },
  { courseCode: 'ETE 4113', name: 'VLSI Design', type: 'theory', semester: 7, series: 4, credits: 3 },
  { courseCode: 'ETE 4114', name: 'Session Based on ETE 4113', type: 'sessional', semester: 7, series: 4, credits: 1.5 },
  { courseCode: 'ETE 4115', name: 'Microprocessor and Interfacing', type: 'theory', semester: 7, series: 4, credits: 3 },
  { courseCode: 'ETE 4116', name: 'Session Based on ETE 4115', type: 'sessional', semester: 7, series: 4, credits: 1.5 },
  { courseCode: 'ETE 4117', name: 'Data Communication and Computer Networks', type: 'theory', semester: 7, series: 4, credits: 3 },
  { courseCode: 'ETE 4118', name: 'Session Based on ETE 4117', type: 'sessional', semester: 7, series: 4, credits: 1.5 },
  { courseCode: 'ETE 4120', name: 'Industrial Training', type: 'sessional', semester: 7, series: 4, credits: 2 },
  
  // 4th Year Even
  { courseCode: 'ETE 4200', name: 'Project and Thesis', type: 'theory', semester: 8, series: 4, credits: 6 },
  { courseCode: 'ETE 4211', name: 'Telecommunication Engineering', type: 'theory', semester: 8, series: 4, credits: 3 },
  { courseCode: 'ETE 4212', name: 'Session Based on ETE 4211', type: 'sessional', semester: 8, series: 4, credits: 1.5 },
  { courseCode: 'ETE 4213', name: 'Satellite Communication and Radar', type: 'theory', semester: 8, series: 4, credits: 3 },
  { courseCode: 'ETE 4214', name: 'Session Based on ETE 4213', type: 'sessional', semester: 8, series: 4, credits: 1.5 },
  { courseCode: 'ETE 4215', name: 'Machine Learning', type: 'theory', semester: 8, series: 4, credits: 3 },
  { courseCode: 'Hum 4215', name: 'Project Management and Legal Issues', type: 'theory', semester: 8, series: 4, credits: 3 },
  
  // Elective Courses - I (3rd Year Odd)
  { courseCode: 'ETE 3221', name: 'Microwave Devices', type: 'theory', semester: 5, series: 3, credits: 3 },
  { courseCode: 'ETE 3222', name: 'Session Based on ETE 3221', type: 'sessional', semester: 5, series: 3, credits: 1.5 },
  { courseCode: 'ETE 3223', name: 'Numerical Techniques in Electromagnetics', type: 'theory', semester: 5, series: 3, credits: 3 },
  { courseCode: 'ETE 3224', name: 'Session Based on ETE 3223', type: 'sessional', semester: 5, series: 3, credits: 1.5 },
  { courseCode: 'ETE 3225', name: 'Digital Image Processing', type: 'theory', semester: 5, series: 3, credits: 3 },
  { courseCode: 'ETE 3226', name: 'Session Based on ETE 3225', type: 'sessional', semester: 5, series: 3, credits: 1.5 },
  
  // Elective Courses - II (4th Year Odd)
  { courseCode: 'ETE 4121', name: 'Multimedia Communication', type: 'theory', semester: 7, series: 4, credits: 3 },
  { courseCode: 'ETE 4123', name: 'Biomedical Engineering', type: 'theory', semester: 7, series: 4, credits: 3 },
  { courseCode: 'ETE 4125', name: 'Radio Wave Propagation', type: 'theory', semester: 7, series: 4, credits: 3 },
  { courseCode: 'ETE 4127', name: 'Spread Spectrum and CDMA Technology', type: 'theory', semester: 7, series: 4, credits: 3 },
  
  // Elective Courses - III (4th Year Even)
  { courseCode: 'ETE 4217', name: 'Internet of Things (IoT)', type: 'theory', semester: 8, series: 4, credits: 3 },
  { courseCode: 'ETE 4219', name: 'Advanced Solid-State Devices', type: 'theory', semester: 8, series: 4, credits: 3 },
  { courseCode: 'ETE 4221', name: 'Microcontroller and Embedded System', type: 'theory', semester: 8, series: 4, credits: 3 },
  { courseCode: 'ETE 4223', name: 'Engineering Materials', type: 'theory', semester: 8, series: 4, credits: 3 },
  { courseCode: 'ETE 4225', name: 'Neural Network & Fuzzy Systems', type: 'theory', semester: 8, series: 4, credits: 3 },
  { courseCode: 'ETE 4227', name: 'Operating System', type: 'theory', semester: 8, series: 4, credits: 3 }
];

async function addCoursesToDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Check for existing courses
    const existingCount = await Course.countDocuments();
    console.log(`📊 Existing courses in database: ${existingCount}`);

    // Insert all courses
    const result = await Course.insertMany(coursesData, { ordered: false });
    console.log(`\n✅ Successfully added ${result.length} courses to the database\n`);

    // Display sample of added courses
    console.log('📌 Sample of added courses:');
    result.slice(0, 5).forEach(course => {
      console.log(`  - ${course.courseCode}: ${course.name}`);
    });

    console.log(`\n  ... and ${result.length - 5} more courses\n`);

    // Show count by semester and series
    const coursesBySemester = {};
    const allCourses = await Course.find({});
    allCourses.forEach(course => {
      if (!coursesBySemester[course.semester]) {
        coursesBySemester[course.semester] = 0;
      }
      coursesBySemester[course.semester]++;
    });

    console.log('📚 Courses by Semester:');
    const semesterNames = ['', '1st Year Odd', '1st Year Even', '2nd Year Odd', '2nd Year Even', '3rd Year Odd', '3rd Year Even', '4th Year Odd', '4th Year Even'];
    Object.entries(coursesBySemester).sort(([a], [b]) => a - b).forEach(([semester, count]) => {
      console.log(`  - Semester ${semester} (${semesterNames[semester]}): ${count} courses`);
    });

    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding courses:', error.message);
    process.exit(1);
  }
}

addCoursesToDatabase();
