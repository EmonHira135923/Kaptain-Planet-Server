import express from "express";
import {
  getMyProfile,
  updateMyProfile
} from "../controllers/users.controller.js";
import { verifyToken, verifyUser } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.config.js";

const router = express.Router();

// ================= USER PROFILE =================

// Get my profile
router.get(
  "/users/me",
  verifyToken,
  getMyProfile
);

// Update my profile
router.patch(
  "/users/me",
  verifyToken,
  upload.single("image"),
  updateMyProfile
);

export default router;
