import express from "express";
import upload from "../middlewares/multer.config.js";
import {
  createBlog,
  updateBlog,
  togglePublishBlog,
  getPublishedBlogs,
  getBlogBySlug,
  getAllBlogsAdmin,
} from "../controllers/blog.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// PUBLIC
router.get("/blogs", getPublishedBlogs);
router.get("/blogs/:slug", getBlogBySlug);

// ADMIN
router.post(
  "/admin/blogs",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  createBlog
);

router.patch(
  "/admin/blogs/:id",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  updateBlog
);

router.patch(
  "/admin/blogs/:id/publish",
  verifyToken,
  verifyAdmin,
  togglePublishBlog
);

router.get(
  "/admin/blogs",
  verifyToken,
  verifyAdmin,
  getAllBlogsAdmin
);

export default router;
