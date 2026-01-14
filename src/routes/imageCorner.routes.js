import express, { Router } from "express";
import { getProjectImages, upload, uploadProjectImages } from "../controllers/imagesCorner.controller.js";
import { verifyAdmin, verifyToken } from "../middlewares/auth.middleware.js";


const router = express.Router();




// GET all images of a project
router.get("/projects/:projectId/images", getProjectImages);

// POST upload images (max 10 per upload)
router.post("/projects/:projectId/images",verifyToken,verifyAdmin, upload.array("images", 10), uploadProjectImages);


export default router;