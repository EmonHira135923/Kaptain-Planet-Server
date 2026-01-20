import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import users from "../routes/users.routes.js";
import auth from "../routes/auth.routes.js";
import admin from "../routes/admin.routes.js";
import blog from "../routes/blog.routes.js";
import projectStart from "../routes/startProject.routes.js";
import comments from "../routes/comment.routes.js";
import project from "../routes/project.routes.js";
import image_corner from "../routes/imageCorner.routes.js";
import latestProjectImage from "../routes/latestProjectImage.routes.js";

const app = express();

// ================= MIDDLEWARES =================
const corsConfig = {
  origin: [`${process.env.LOCAL_DOMAIN}`, `${process.env.SITE_DOMAIN}`],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsConfig));
app.use(express.json());
app.use(cookieParser());

// ================= ROUTES =================

// Project Start
app.use("/", projectStart);

// favicon handle
app.get("/favicon.ico", (req, res) => res.status(204).end());
app.get("/favicon.png", (req, res) => res.status(204).end());

// Auth routes
app.use("/api", auth);

// User routes (logged user)
app.use("/api", users);

// Admin routes
app.use("/api", admin);

// Blog routes
app.use("/api", blog);

// Comments
app.use("/api", comments);

// Project
app.use("/api", project);

// ImageCorner
app.use("/api", image_corner);
app.use("/api", latestProjectImage);

// ================= GLOBAL ERROR HANDLER =================
app.use((err, req, res, next) => {
  console.error("🔥 Global Error:", err);

  if (res.headersSent) return next(err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

export default app;
