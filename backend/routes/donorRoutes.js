// routes/donorRoutes.js
import express from "express";
import  authMiddleware  from "../middlewares/authMiddleware.js";
import { getMyDonations } from "../controllers/MyDonationsController.js";


import {
  getCamps,
  getCampDetails,
  registerForCamp,
  saveCamp,
  requestBlood,

  getAllDonors,
  getProfile,
  updateProfile,
  checkRegistration,
  getDonorRequests,
  respondToEmergencyRequest,
  getMyCampRegistrations,
  getMyResponses,
  // getDonorOverview,
       
} from "../controllers/donorController.js";



const router = express.Router();

router.get("/", authMiddleware, getAllDonors);


// Get all camps
router.get("/camps", authMiddleware, getCamps);

router.get("/requests", authMiddleware, getDonorRequests);


// Create new blood request
router.post("/request", authMiddleware, requestBlood);

router.post("/respond/:requestId" ,  authMiddleware, respondToEmergencyRequest);

// Get donor profile
router.get("/profile", authMiddleware, getProfile);

// Update donor profile
router.put("/profile", authMiddleware, updateProfile);


router.get("/my-registrations", authMiddleware, getMyCampRegistrations);

//get camp details 

router.get("/camps/:id", authMiddleware, getCampDetails);

router.post("/camps/:id/register", authMiddleware, registerForCamp);

router.post("/camps/:id/save", authMiddleware, saveCamp);

// routes/donorRoutes.js
router.get("/camps/:id/check", authMiddleware, checkRegistration);




// GET /api/v1/donations/my
router.get("/my", authMiddleware, getMyDonations);

router.get("/responses/my", authMiddleware, getMyResponses);

// router.get("/overview" , authMiddleware , getDonorOverview);


export default router;
