



import express from "express";
import authMiddleware, { isHospital, isOrganization } from "../middlewares/authMiddleware.js";


import {
  createRequest,
  listOpenRequests,
  respondToRequest,
  markFulfilled,
  listPledgedRequests,
  listRejectedRequests,
  listHospitalPledgedResponses,
  hospitalActionOnResponse,
  listHospitalHistory,
  getMyRequests,
  getDonorsRequestResponses,
  updateDonationResponse,
  getActiveDonations,
  cancelRequest,
  getDonationHistory,
  completeDonation,
} from "../controllers/hospitalRequestController.js";

import { getHospitalProfile } from "../controllers/hospitalController.js";


const router = express.Router();

// ---------------- HOSPITAL ----------------

router.post("/create", authMiddleware, isHospital, createRequest);

router.post("/:requestId/fulfill", authMiddleware, isHospital, markFulfilled);

router.get("/profile", authMiddleware, isHospital, getHospitalProfile);

router.get("/responses", authMiddleware, isHospital, listHospitalPledgedResponses);

router.post(
  "/:requestId/response/:responseId",
  authMiddleware,
  isHospital,
  hospitalActionOnResponse
);

router.get("/history/org", authMiddleware, isHospital, listHospitalHistory);

router.get(
  "/history/donor",
  authMiddleware,
  isHospital,
  getDonationHistory
);

router.get("/my-requests", authMiddleware, isHospital, getMyRequests);

// ---------------- ORGANIZATION ----------------

router.get("/open", authMiddleware, isOrganization, listOpenRequests);

router.post(
  "/:requestId/respond",
  authMiddleware,
  isOrganization,
  respondToRequest
);

router.get("/pledged-requests", authMiddleware, isOrganization, listPledgedRequests);

router.get(
  "/request-history",
  authMiddleware,
  isOrganization,
  listRejectedRequests
);




router.get(
  "/request/:requestId/donors",
   authMiddleware, 
   isHospital, 
   getDonorsRequestResponses);


   router.patch(
  "/response/:responseId",
  authMiddleware,
  isHospital,
  updateDonationResponse
);

  router.patch(
  "/request/:requestId/cancel",
  authMiddleware,
  isHospital,
  cancelRequest
);

router.put("/donation/complete/:id", authMiddleware, isHospital, completeDonation);

router.get(
  "/active-donations",
  authMiddleware,
  isHospital,
  getActiveDonations
);









export default router;
