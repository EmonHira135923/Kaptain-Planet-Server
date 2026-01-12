// routes/comment.routes.js
import express from "express";
import {
  addComment,
  replyToComment,
  getNestedCommentsByBlog,
  getNestedCommentsByProject,
  deleteComment,
} from "../controllers/comment.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();


// Legacy routes for backward compatibility
router.get("/blogs/:slug/comments", getNestedCommentsByBlog);
router.get("/projects/:projectId/comments", getNestedCommentsByProject);

// AUTH ROUTES (User/Admin)
router.post("/comments", verifyToken, addComment);
router.post("/comments/reply", verifyToken, replyToComment);
router.delete("/comments/:id", verifyToken, deleteComment);

export default router;