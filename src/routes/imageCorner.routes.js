import express, { Router } from "express";
import { deleteProjectImage, getImageById, getProjectImages, updateProjectImage, upload, uploadProjectImages } from "../controllers/imagesCorner.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";


const router = express.Router();




// GET all images of a project
router.get("/projects/:projectId/images", getProjectImages);

// get image by id
router.get("/images/:id",verifyToken, getImageById);


// POST upload images (max 10 per upload)
router.post("/projects/:projectId/images",verifyToken,verifyAdmin, upload.array("images", 10), uploadProjectImages);

// PATCH replace single image
router.patch("/images/:id", upload.single("image"),verifyToken,verifyAdmin, updateProjectImage);

// DELETE single image
router.delete("/images/:id",verifyToken,verifyAdmin, deleteProjectImage);

export default router;