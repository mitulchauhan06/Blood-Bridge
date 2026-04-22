import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { createCamp, getAllCamps, getMyCamps , deleteCamp , updateCamp } from "../controllers/campsController.js";



const router = express.Router();

// CREATE CAMP
router.post("/create", authMiddleware, createCamp);

// GET ALL CAMPS
router.get("/", getAllCamps);


// GET MY  camp s
router.get("/mine", authMiddleware, getMyCamps);


// this is for delete camp 
router.delete("/:id", authMiddleware, deleteCamp);


//this for update camp 
router.put("/:id", authMiddleware, updateCamp);




export default router;
