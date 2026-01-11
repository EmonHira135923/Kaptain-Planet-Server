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
  "/admin/create-project",
  verifyToken,
  verifyAdmin,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "image1", maxCount: 1 },
    { name: "image2", maxCount: 1 },
    { name: "image3", maxCount: 1 }
  ]),
  createProject
);

// Get all projects
router.get("/all-project", getAllProjects);

router.get("/admin/all-project",verifyToken,verifyAdmin ,getAllProjects);
router.get("/admin/get-project/:id",verifyToken,verifyAdmin,getProjectById);

// Get a single project by _id
router.get("/get-project/:id",  getProjectById);

// Update a project by _id
router.put(
  "/admin/update-project/:id",
  verifyToken,
  verifyAdmin,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "image1", maxCount: 1 },
    { name: "image2", maxCount: 1 },
    { name: "image3", maxCount: 1 }
  ]),
  updateProjectById
);

// Delete a project by _id
router.delete("/delete-project/:id", verifyToken, verifyAdmin, deleteProjectById);

export default router;
