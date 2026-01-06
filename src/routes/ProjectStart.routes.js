import express from "express";
import { ProjectStartController } from "../controllers/ProjectStart.controller.js";


const router = express.Router();

router.get("/",ProjectStartController);

export default router;