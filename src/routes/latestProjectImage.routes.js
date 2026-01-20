import express from "express";
import {
  createLatestImages,
  getLatestImages,
  updateLatestImage,
  deleteLatestImage,
  getLatestImageById,
} from "../controllers/latestProjectImage.controller.js";
import upload from "../middlewares/multer.config.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// ✅ Create 5 images at once
router.post(
  "/latest-images/init",
  verifyToken,
  verifyAdmin,
  upload.array("images", 5), // ৫টা ছবি একসাথে আপলোড করার জন্য
  createLatestImages,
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
