// routes/comment.routes.js
import express from "express";
import {
  addComment,
  replyToComment,
  getNestedCommentsByBlog,
  deleteComment,
  // New functions for projects
  getNestedCommentsByProject,
  getCommentsByProject,
} from "../controllers/comment.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// PUBLIC ROUTES
// Blog comments
router.get("/blogs/:blogId/comments", getNestedCommentsByBlog);

// Project comments
router.get("/projects/:projectId/comments", getNestedCommentsByProject);

// AUTH ROUTES (User/Admin)
// Add comment (for both blog and project)
router.post("/comments", verifyToken, addComment);

// Reply to comment
router.post("/comments/reply", verifyToken, replyToComment);

// Delete comment
router.delete("/comments/:id", verifyToken, deleteComment);

// Additional routes for getting simple comments list
router.get("/blogs/:blogId/comments/list", getCommentsByBlog); // If you have this function
router.get("/projects/:projectId/comments/list", getCommentsByProject);

export default router;