import mongoose from "mongoose";
import dotenv from "dotenv";
import Course from "./models/courseModel.js";

dotenv.config();

async function verifyCourses() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    const count = await Course.countDocuments();
    console.log(`✅ Total courses in database: ${count}`);

    // Get sample courses by semester
    const sem1 = await Course.find({ semester: 1 }).limit(3);
    const sem8 = await Course.find({ semester: 8 }).limit(3);

    console.log("\n📚 Sample 1st Semester Courses:");
    sem1.forEach((c) => console.log(`   - ${c.courseCode}: ${c.name}`));

    console.log("\n📚 Sample 8th Semester Courses:");
    sem8.forEach((c) => console.log(`   - ${c.courseCode}: ${c.name}`));

    // Count by type
    const theories = await Course.countDocuments({ type: "theory" });
    const sessionals = await Course.countDocuments({ type: "sessional" });

    console.log(`\n📊 Course Types:
   - Theory courses: ${theories}
   - Sessional courses: ${sessionals}`);

    console.log("\n✅ Database verification complete!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

verifyCourses();
