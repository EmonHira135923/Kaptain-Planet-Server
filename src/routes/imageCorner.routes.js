import express, { Router } from "express";
import {
  deleteProjectImage,
  getAllImages,
  getImageById,
  getProjectImages,
  updateProjectImage,
  upload,
  uploadProjectImages,
} from "../controllers/imagesCorner.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/projects/:projectId/images", getProjectImages);

// GET all images of a project
router.get(
  "/admin/projects/:projectId/images",
  verifyToken,
  verifyAdmin,
  getProjectImages,
);

// all images
router.get("/admin/images", verifyToken, verifyAdmin, getAllImages);

// get image by id
router.get("/admin/images/:id", verifyToken, verifyAdmin, getImageById);

// POST upload images (max 10 per upload)
router.post(
  "/admin/projects/:projectId/images",
  verifyToken,
  verifyAdmin,
  upload.array("images", 10),
  uploadProjectImages,
);

// PATCH replace single image
router.patch(
  "/admin/images/:id",
  upload.single("image"),
  verifyToken,
  verifyAdmin,
  updateProjectImage,
);

// DELETE single image
router.delete(
  "/admin/images/:id",
  verifyToken,
  verifyAdmin,
  deleteProjectImage,
);

export default router;
