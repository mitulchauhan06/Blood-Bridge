

import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  registerController,
  loginController,
  getProfileController,
  updateProfileController,
} from "../controllers/authController.js";

const router = express.Router();

// Auth routes
router.post("/register", registerController);
router.post("/login", loginController);

// Profile routes
router.get("/me", authMiddleware, getProfileController);
router.put("/profile", authMiddleware, updateProfileController);

export default router;



