import express from "express";
import upload from "../middlewares/multer.config.js";
import {
  createBlog,
  updateBlog,
  togglePublishBlog,
  getPublishedBlogs,
  getBlogBySlug,
  getAllBlogsAdmin,
  deleteBlog,
  getBlogByIdAdmin,
} from "../controllers/blog.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";
import { validateBlogCreate } from "../middlewares/role.middleware.js";

const router = express.Router();

// PUBLIC
router.get("/blogs", getPublishedBlogs);
// router.get("/blogs/:slug",verifyToken, getBlogBySlug);
router.get("/blogs/:slug", getBlogBySlug);

// ADMINg
router.post(
  "/admin/blogs",
  verifyToken,
  verifyAdmin,
  upload.any("image"),
  validateBlogCreate,
  createBlog
);

router.patch(
  "/admin/blogs/:id",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  validateBlogCreate,
  updateBlog
);

// Get single blog by ID
router.get(
  "/admin/blogs/:id",
  verifyToken,
  verifyAdmin,
  getBlogByIdAdmin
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


router.delete(
  "/admin/blogs/:id",
  verifyToken,
  verifyAdmin,
  deleteBlog
);

export default router;
