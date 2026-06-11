// routes/orgRoutes.js

import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";

import {
  getOrgProfile,
  updateOrgProfile,
  markRegistrationAsDonated,
  approveRegistration,
  rejectRegistration,
  deleteHistory, 
  archiveForOrg,
  getOrgRequests,
} from "../controllers/orgController.js";

import {
  listOpenRequests,
  listPledgedRequests,
  listRejectedRequests,

} from "../controllers/hospitalRequestController.js";


import User from "../models/userModel.js";
import { getCampRegistrations } from "../controllers/campRegistrationController.js";

const router = express.Router();


// -------------------------------
// ORG PROFILE
// -------------------------------
router.get("/profile", authMiddleware, getOrgProfile);
router.put("/profile", authMiddleware, updateOrgProfile);


// -------------------------------
// DONOR LIST
// -------------------------------
router.get("/donors", authMiddleware, async (req, res) => {
  if (req.user.role !== "organization")
    return res.status(403).json({ message: "Forbidden" });

  const donors = await User.find({ role: "donor" }).select("-password");
  res.json(donors);
});


// -------------------------------
// CAMP REGISTRATIONS
// -------------------------------
router.get("/camps/:campId/registrations", authMiddleware, getCampRegistrations);


router.put("/registrations/:id/donated", authMiddleware, markRegistrationAsDonated);
router.put("/registrations/:id/approve", authMiddleware, approveRegistration);
router.put("/registrations/:id/reject", authMiddleware, rejectRegistration);


// -------------------------------
// REQUESTS FOR ORGANIZATION
// -------------------------------

// Open requests → used in Org Dashboard
router.get("/open-requests", authMiddleware, listOpenRequests);

// Pledged responses by org → used in Pledged tab
router.get("/pledged-requests", authMiddleware, listPledgedRequests);

// Rejected responses by org → used in History tab
router.get("/history", authMiddleware, listRejectedRequests);


// -------------------------------
// DELETE HISTORY (archive only)
// -------------------------------
router.delete("/history/:requestId", authMiddleware, deleteHistory);
  
router.get("/requests" , authMiddleware, getOrgRequests);

router.patch("/archive/:requestId", authMiddleware, archiveForOrg);

export default router;
