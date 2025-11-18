import express from "express";
import mongoose from "mongoose";
import bodyParser from "body-parser";
import multer from "multer";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import User from "./models/userModel.js";
import Routine from "./models/routineModel.js";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

dotenv.config();

// Fix __dirname for ES modules (import/export syntax)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Setup multer for file uploads
const uploadDir = path.join(__dirname, "public", "uploads");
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
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Serve static files from public/ (CSS, JS, images)
app.use(express.static(path.join(__dirname, "public")));

// Make upload middleware available globally
app.locals.upload = upload;

// Routes and startup are handled inside an async function so we don't use top-level await
async function startServer() {
  try {
    // Database Connection
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // Check if the admin exists; if not, create one.
    // If an admin exists but the password isn't hashed, hash & update it.
    let admin = await User.findOne({ role: "admin" });
    if (!admin) {
      const hashed = await bcrypt.hash("admin123", 10);
      admin = new User({
        email: "admin@example.com",
        password: hashed,
        role: "admin",
      });
      await admin.save();
      console.log("Admin account created!");
    } else {
      // Simple check: bcrypt hashes typically start with "$2". If not hashed, update it.
      if (
        typeof admin.password === "string" &&
        !admin.password.startsWith("$2")
      ) {
        admin.password = await bcrypt.hash(admin.password, 10);
        await admin.save();
        console.log("Existing admin password hashed/updated.");
      }
    }

    // Load routine data from JSON only on first run (optional)
    // To reload from JSON, set LOAD_ROUTINE_DATA_FROM_JSON=true in .env
    if (process.env.LOAD_ROUTINE_DATA_FROM_JSON === "true") {
      try {
        const routineDataPath = path.join(
          __dirname,
          "public",
          "routine-data.json"
        );
        if (fs.existsSync(routineDataPath)) {
          // Delete old routine entries
          await Routine.deleteMany({});

          // Load new routine data
          const routineData = JSON.parse(
            fs.readFileSync(routineDataPath, "utf8")
          );
          await Routine.insertMany(routineData);
          console.log(
            `✅ Loaded ${routineData.length} routine entries from routine-data.json`
          );
        }
      } catch (err) {
        console.error("Note: Could not load routine data from JSON:", err.message);
      }
    } else {
      // Check if database is empty, if so load from JSON
      const routineCount = await Routine.countDocuments();
      if (routineCount === 0) {
        try {
          const routineDataPath = path.join(
            __dirname,
            "public",
            "routine-data.json"
          );
          if (fs.existsSync(routineDataPath)) {
            const routineData = JSON.parse(
              fs.readFileSync(routineDataPath, "utf8")
            );
            await Routine.insertMany(routineData);
            console.log(
              `✅ Loaded ${routineData.length} routine entries from routine-data.json`
            );
          }
        } catch (err) {
          console.error("Note: Could not load routine data:", err.message);
        }
      } else {
        console.log(`✅ Routine data loaded from database (${routineCount} entries)`);
      }
    }

    // Routes
    app.use("/auth", authRoutes);
    app.use("/api", courseRoutes);
    app.use("/api/notices", (await import("./routes/noticeRoutes.js")).default);
    app.use("/series", (await import("./routes/seriesRoutes.js")).default);
    app.use(
      "/api/routine",
      (await import("./routes/routineRoutes.js")).default
    );

    // Root route (optional - express.static will already serve index.html)
    app.get("/", (req, res) => {
      res.sendFile(path.join(__dirname, "public", "index.html"));
    });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () =>
      console.log(`Server started on  http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

startServer();
