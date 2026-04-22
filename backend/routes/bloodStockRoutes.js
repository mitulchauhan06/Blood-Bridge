import express from "express";
import authMiddleware, { isHospital } from "../middlewares/authMiddleware.js";
import {
  getHospitalStock,
  createHospitalStock,
  updateHospitalStock,
  getAllHospitalsStock,
} from "../controllers/bloodStockController.js";

const router = express.Router();

// Attach authMiddleware first, then isHospital
router.post("/create", authMiddleware, isHospital, createHospitalStock);
router.get("/", authMiddleware, isHospital, getHospitalStock);
router.put("/update", authMiddleware, isHospital, updateHospitalStock);

// Admin/Org route (no hospital restriction)
router.get("/all", authMiddleware, getAllHospitalsStock);

export default router;
