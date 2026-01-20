import express from "express";
import {
  getLatestImages,
  updateLatestImage,
  deleteLatestImage,
  getLatestImageById,
  createLatestImage,
} from "../controllers/latestProjectImage.controller.js";
import upload from "../middlewares/multer.config.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// ✅ Create 5 images at once
router.post(
  "/latest-images/init",
  verifyToken,
  verifyAdmin,
  upload.single("image"), // ⬅️ single image
  createLatestImage,
);

// ✅ Get all latest images (max 5)
router.get("/latest-images", getLatestImages);

router.get("/latest-images/:id", getLatestImageById);

// ✅ Update single image
router.put(
  "/latest-images/:id",
  verifyToken,
  verifyAdmin,
  upload.single("images"), // single image update
  updateLatestImage,
);

// ✅ Delete single image
router.delete(
  "/latest-images/:id",
  verifyToken,
  verifyAdmin,
  deleteLatestImage,
);

export default router;
