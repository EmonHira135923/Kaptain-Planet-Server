// routes/comment.routes.js
import express from "express";
import {
  addComment,
  replyToComment,
  getNestedCommentsByBlog,
  getNestedCommentsByProject,
  getNestedCommentsByTarget,
  deleteComment,
} from "../controllers/comment.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// PUBLIC ROUTES
// Unified route for getting nested comments
router.get("/:type/:targetId/comments", getNestedCommentsByTarget);

// Legacy routes for backward compatibility
router.get("/blogs/:blogId/comments", getNestedCommentsByBlog);
router.get("/projects/:projectId/comments", getNestedCommentsByProject);

// AUTH ROUTES (User/Admin)
router.post("/comments", verifyToken, addComment);
router.post("/comments/reply", verifyToken, replyToComment);
router.delete("/comments/:id", verifyToken, deleteComment);

export default router;