import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import projectsStart from "../routes/ProjectStart.routes.js";
import users from "../routes/users.routes.js";
import auth from "../routes/auth.routes.js";
import admin from "../routes/admin.routes.js";
import blog from "../routes/blog.routes.js";

const app = express();

// ================= MIDDLEWARES =================
app.use(
  cors({
    origin: true,
    credentials: true
  })
);

app.use(express.json());
app.use(cookieParser());

// ================= ROUTES =================

// Base / test route
app.use("/", projectsStart);

// Auth routes
app.use("/api", auth);

// User routes (logged user)
app.use("/api", users);

// Admin routes
app.use("/api", admin);

// Blog routes
app.use("/api",blog);

// ================= GLOBAL ERROR HANDLER =================
app.use((err, req, res, next) => {
  console.error("🔥 Global Error:", err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});


export default app;
