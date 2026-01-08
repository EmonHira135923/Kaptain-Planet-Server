import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import users from "../routes/users.routes.js";
import auth from "../routes/auth.routes.js";
import admin from "../routes/admin.routes.js";
import blog from "../routes/blog.routes.js";
import projectStart from "../routes/startProject.routes.js";
import comments from "../routes/comment.routes.js";

const app = express();

// ================= MIDDLEWARES =================
const corsConfig = {
  origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://localhost:5000",
    "https://kaptain-planet-api.vercel.app",
    " https://api-kaptain-planet.vercel.app/api",
    "https://kaptain-planet-client.vercel.app",
    "https://amazing-marigold-1c9794.netlify.app",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.options("", cors(corsConfig));

app.use(cors(corsConfig));
app.use(express.json());
app.use(cookieParser());

// ================= ROUTES =================

// Project Start
app.use("/", projectStart);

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
