import express from "express";
import upload from "../middlewares/multer.config.js";
import {
  CreateUserController,
  LoginController,
  LogoutController,
  GetMyProfileController
} from "../controllers/auth.controller.js";
import {
  checkUniqueUser,
  validateLogin,
  validateRegister
} from "../middlewares/validate.middleware.js";
import { verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// ========== AUTH ==========
router.post(
  "/auth/register",
  upload.single("image"),
  validateRegister,
  checkUniqueUser,
  CreateUserController
);

router.post(
  "/auth/login",
  validateLogin,
  LoginController
);

router.get(
  "/auth/me",
  verifyToken,
  GetMyProfileController
);

router.post(
  "/auth/logout",
  verifyToken,
  LogoutController
);

export default router;
