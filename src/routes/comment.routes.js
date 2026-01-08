import express from "express";
import {
  addComment,
  replyToComment,
  getNestedCommentsByBlog,
  deleteComment,
} from "../controllers/comment.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// PUBLIC
router.get(
  "/blogs/:blogId/comments",
  getNestedCommentsByBlog
);

// AUTH (User/Admin)
router.post("/comments", verifyToken, addComment);
router.post("/comments/reply", verifyToken, replyToComment);
router.delete("/comments/:id", verifyToken, deleteComment);

export default router;
