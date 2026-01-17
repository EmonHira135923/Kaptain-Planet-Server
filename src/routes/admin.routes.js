import express from "express";
import upload from "../middlewares/multer.config.js";
import {
  getAllUsers,
  getUserById,
  updateUserByAdmin,
  deleteUserByAdmin
} from "../controllers/admin.controller.js";
import { verifyToken, verifyAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

// ================= ADMIN USER MANAGEMENT =================

// Get all users
router.get(
  "/admin/users",
  verifyToken,
  verifyAdmin,
  getAllUsers
);

// Get single user
router.get(
  "/admin/users/:id",
  verifyToken,
  verifyAdmin,
  getUserById
);

// Update user (phone, image, role)
router.patch(
  "/admin/users/:id",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  updateUserByAdmin
);

// Delete user
router.delete(
  "/admin/users/:id",
  verifyToken,
  verifyAdmin,
  deleteUserByAdmin
);

export default router;
