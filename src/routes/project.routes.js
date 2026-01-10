import express from "express";
import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProjectById,
  deleteProjectById
} from "../controllers/project.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/multer.config.js";

const router = express.Router();

// Create a new project
router.post(
  "/create-project",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  createProject
);

// Get all projects
router.get("/all-project", verifyToken, getAllProjects);

// Get a single project by _id
router.get("/get-project/:id", verifyToken, getProjectById);

// Update a project by _id
router.put(
  "/update-project/:id",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  updateProjectById
);

// Delete a project by _id
router.delete("/delete-project/:id", verifyToken, verifyAdmin, deleteProjectById);

export default router;
