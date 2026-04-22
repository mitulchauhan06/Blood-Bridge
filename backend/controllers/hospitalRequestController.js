import HospitalRequest from "../models/hospitalRequestModel.js"; // make sure file name matches
import User from "../models/userModel.js";
import DonationResponse from "../models/DonationResponse.js";
import Notification from "../models/notificationModel.js";
import mongoose from "mongoose";
//import { sendNotificationToUser } from "../socket/socket.js";
import { createNotification } from "../utils/notificationService.js";

import { io } from "../socket/socket.js";
// ----------------------------
// CREATE ORGANIZATION REQUEST
// ----------------------------
export const createRequest = async (req, res) => {
  try {
    const {
      bloodGroups,
      unitsRequired,
      priority,
      requestDate,
      neededBefore,
      additionalNotes,
      targetOrgId
    } = req.body;

    let nearbyDonors = [];

    // ---------- VALIDATION ----------
    if (!bloodGroups || bloodGroups.length === 0) {
      return res.status(400).json({ message: "At least one blood group is required." });
    }
    if (!unitsRequired || Object.keys(unitsRequired).length === 0) {
      return res.status(400).json({ message: "Units per group is required." });
    }

    // ---------- LOAD HOSPITAL ----------
    const hospital = await User.findById(req.user._id);
    if (!hospital) return res.status(404).json({ message: "Hospital not found." });

    console.log("Hospital location:", hospital.location);
console.log("Blood groups:", bloodGroups);

console.log("Finding donors...");

    // ---------- CREATE REQUEST ----------
    const request = await HospitalRequest.create({
      requestedBy: req.user._id,
     requestType: req.body.requestType || "organization",
      bloodGroups,
      unitsRequired,
      priority,
      requestDate,
      neededBefore,
      additionalNotes,
      contactName: hospital.fullName,
      contactPhone: hospital.phone,
      contactEmail: hospital.email,
      hospitalAddress: hospital.address,
        location: hospital.location,
      targetOrgId: targetOrgId || null,
      status: "open",
      responses: []
    });

  
     // ---------- NOTIFICATION ----------
if (req.body.requestType === "emergency") {

  if (!hospital.location || !hospital.location.coordinates) {
  return res.status(400).json({
    message: "Hospital location not set properly",
  });
}

 
  nearbyDonors = await User.find({
  role: "donor",
  bloodGroup: { $in: bloodGroups },
  location: {
    $near: {
      $geometry: {
        type: "Point",
        coordinates: hospital.location.coordinates,
      },
      $maxDistance: 10000, // 10 KM
    },
  },
});

console.log("Nearby donors found:", nearbyDonors.length);
console.log("Donors:", nearbyDonors);

// 🔥 SEND NOTIFICATION ONLY TO MATCHED DONORS
for (const donor of nearbyDonors) {
  await createNotification({
    title: "Emergency Blood Needed",
    message: `${hospital.fullName} urgently needs ${bloodGroups.join(", ")}`,
    type: "emergency",
    receiver: donor._id,
    relatedRequest: request._id,
    createdBy: req.user._id,
  });
}
 

await createNotification({
  title: "Emergency Blood Request",
  message: `${hospital.fullName} needs urgent blood support`,
  type: "emergency",
  targetRole: "organization",
  relatedRequest: request._id,
  createdBy: req.user._id,
});

} else {
  
  await createNotification({
    title: "New Blood Request",
    message: `${hospital.fullName} needs blood units. Priority: ${priority}`,
    type: "request",
    targetRole: "organization",
    relatedRequest: request._id,
    createdBy: req.user._id
  });
}


   
  

    res.status(201).json({ success: true, request });
  } catch (err) {
    console.error("CREATE REQUEST ERROR:", err);
    console.error(err);
    res.status(500).json({ message: "Server error" ,    error: err.message,});
  }
};

// ----------------------------
// LIST OPEN REQUESTS (FOR ORGS)
// ----------------------------
export const listOpenRequests = async (req, res) => {
  try {
    const filter = {
      status: "open",

      // show only requests that are meant for this org or for all orgs
      $or: [
        { targetOrgId: null },
        { targetOrgId: req.user._id }
      ],

      // exclude requests where this org has already responded
      "responses.orgId": { $ne: req.user._id }
    };

    const requests = await HospitalRequest.find(filter)
      .populate("requestedBy", "fullName phone email address")
      .populate("responses.orgId", "fullName phone email address")
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


export const getMyRequests = async (req, res) => {
  try {
    const hospitalId = req.user._id;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const search = req.query.search || "";
    const status = req.query.status || "all";

    const query = {
      requestedBy: hospitalId,
      ...(status !== "all" && { status }),
      ...(search && {
        $or: [
          { additionalNotes: { $regex: search, $options: "i" } },
          { contactName: { $regex: search, $options: "i" } },
          { contactPhone: { $regex: search, $options: "i" } },
          { contactEmail: { $regex: search, $options: "i" } },
          { bloodGroups: { $elemMatch: { $regex: search, $options: "i" } } },
        ]
      })
    };

    const total = await HospitalRequest.countDocuments(query);

    const requests = await HospitalRequest.find(query)
      .populate("responses.orgId", "fullName phone email address")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.json({
      success: true,
      page,
      totalPages: Math.ceil(total / limit),
      total,
      requests,
    });

  } catch (err) {
    console.error("Error fetching hospital requests:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};



// Updated respondToRequest — supports multi-group pledges and notifications
export const respondToRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action  , pledgeTill} = req.body; // expected "pledge" or "reject"
    const orgId = req.user._id;

    console.log("RESPOND BODY:", req.body);

   

    if (!["pledge", "reject"].includes(action)) {
      return res.status(400).json({ message: "Invalid action type." });
    }

    const request = await HospitalRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Request not found" });

    let pledgeUnits = req.body.pledgeUnits;
    const singleUnits = Number(req.body.units || 0);

    if (!pledgeUnits && singleUnits > 0) {
     
      if (Array.isArray(request.bloodGroups) && request.bloodGroups.length === 1) {
        pledgeUnits = { [request.bloodGroups[0]]: singleUnits };
      } else {
      
        pledgeUnits = { [request.bloodGroups?.[0] || "unknown"]: singleUnits };
      }
    }

    
    if (action === "reject") pledgeUnits = {};

   
    if (pledgeUnits && typeof pledgeUnits === "object" && Object.keys(pledgeUnits).length > 0) {
      const allowedGroups = Array.isArray(request.bloodGroups) ? request.bloodGroups : [];
      for (const [bg, v] of Object.entries(pledgeUnits)) {
        
        if (!allowedGroups.includes(bg)) {
          return res.status(400).json({ message: `Invalid blood group '${bg}' — not requested by hospital.` });
        }
        const num = Number(v);
        if (isNaN(num) || num < 1) {
          return res.status(400).json({ message: `Invalid units for ${bg}. Must be a number ≥ 1.` });
        }
       
        pledgeUnits[bg] = num;
      }
    }


    let pledgeTillDate = null;

if (action === "pledge") {
  if (!pledgeTill) {
    return res.status(400).json({ message: "Pledge till date is required." });
  }

  pledgeTillDate = new Date(pledgeTill);
  if (isNaN(pledgeTillDate.getTime())) {
    return res.status(400).json({ message: "Invalid pledge till date." });
  }

  if (pledgeTillDate < new Date()) {
    return res.status(400).json({ message: "Pledge till date must be in the future." });
  }
}




    let existingResponse = request.responses.find(
      (r) => r.orgId && r.orgId.toString() === orgId.toString()
    );

    const now = new Date();
    if (existingResponse) {
      
      if (action === "pledge") {
       
        existingResponse.pledgeUnits = Object.keys(pledgeUnits || {}).length ? pledgeUnits : existingResponse.pledgeUnits || {};
      
        existingResponse.units = Object.values(existingResponse.pledgeUnits || {}).reduce((a, b) => a + b, 0);
        existingResponse.pledgeTill = pledgeTillDate; 
        existingResponse.status = "pledged";
      } else {
      
        existingResponse.pledgeUnits = {};
        existingResponse.units = 0;
        existingResponse.pledgeTill = null;
        existingResponse.status = "rejected";
      }
      existingResponse.note = req.body.note || existingResponse.note || "";
      existingResponse.respondedAt = now;
    } else {
     
      const entry = {
        orgId,
        note: req.body.note || "",
        respondedAt: now,
        status: action === "pledge" ? "pledged" : "rejected",
        archivedByOrg: false,
        createdAt: now,
      };

      if (action === "pledge") {
        entry.pledgeUnits = Object.keys(pledgeUnits || {}).length ? pledgeUnits : {};
        entry.units = Object.values(entry.pledgeUnits).reduce((a, b) => a + b, 0);
          entry.pledgeTill = pledgeTillDate;
      } else {
        entry.pledgeUnits = {};
        entry.units = 0;
      }

      request.responses.push(entry);
    }

   
    if (action === "pledge" && ["open", "pending"].includes(request.status)) {
      request.status = "pledged";
    }

    await request.save();

    // Build a human-friendly pledge summary for notification
    const lastResponse = request.responses.find((r) => r.orgId && r.orgId.toString() === orgId.toString());
    let notificationMessage = "";
    if (action === "pledge" && lastResponse && lastResponse.pledgeUnits && Object.keys(lastResponse.pledgeUnits).length) {
      const parts = Object.entries(lastResponse.pledgeUnits).map(([g, u]) => `${g}:${u}`);
      const total = Object.values(lastResponse.pledgeUnits).reduce((a, b) => a + b, 0);
      notificationMessage = `${req.user.fullName} pledged ${parts.join(", ")} (total ${total} units) to your request.`;
    } else if (action === "reject") {
      notificationMessage = `${req.user.fullName} rejected your request.`;
    } else {
   
      notificationMessage = `${req.user.fullName} responded to your request.`;
    }

   
    await Notification.create({
      title: `Organization ${action === "pledge" ? "Pledged" : "Rejected"} Your Request`,
      message: notificationMessage,
      type: "request",
      receiver: request.requestedBy, // hospital ID
      relatedRequest: request._id,
      createdBy: orgId,
    });

    
   
    if (global.io) {
      global.io
        .to(request.requestedBy.toString()) // hospital room
        .emit("hospital_notification", {
          requestId: requestId,
          orgId: orgId,
          pledgeUnits: lastResponse ? (lastResponse.pledgeUnits || {}) : {},
          units: lastResponse ? (lastResponse.units || 0) : 0,
          pledgeTill: lastResponse?.pledgeTill || null,
          action,
          note: lastResponse ? lastResponse.note : "",
        });
    }

    // Return updated request (populate org info for responses if desired)
    const updated = await HospitalRequest.findById(requestId)
      .populate("responses.orgId", "fullName phone email address")
      .populate("requestedBy", "fullName phone email address");

    return res.json({ success: true, request: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};



// ----------------------------
//
// ----------------------------
export const markFulfilled = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await HospitalRequest.findById(requestId);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = "fulfilled";
    await request.save();

    if (global.io) {
      global.io.to(request.requestedBy.toString()).emit("org_request_fulfilled", { requestId });
    }

    res.json({ success: true, request });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// ----------------------------
// LIST PLEDGED REQUESTS (FOR ORGS)
// ----------------------------
export const listPledgedRequests = async (req, res) => {
  try {
    const orgId = req.user._id;

    const requests = await HospitalRequest.find({
      responses: {
        $elemMatch: {
          orgId: orgId,
          status: { $in: ["pledged", "approved"] },
          archivedByOrg: { $ne: true }   // 🚀 EXCLUDE archived
        }
      }
    })
      .populate("requestedBy", "fullName phone email address")
      .populate("responses.orgId", "fullName phone email address")
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// ----------------------------
// LIST REJECTED REQUESTS / HISTORY (FOR ORGS)
// ----------------------------
export const listRejectedRequests = async (req, res) => {
  try {
    const orgId = new mongoose.Types.ObjectId(req.user._id);

    const requests = await HospitalRequest.find({
      responses: {
        $elemMatch: {
          orgId: orgId,
          status: { $in: ["rejected", "fulfilled"] },
          archivedByOrg: { $ne: true }
        }
      }
    })
      .populate("requestedBy", "fullName phone email address")
      .populate("responses.orgId", "fullName phone email address")
      .sort({ updatedAt: -1 });

    // ✅ ADD THIS BLOCK (VERY IMPORTANT)
    const formattedRequests = requests.map((reqDoc) => {
      const reqObj = reqDoc.toObject();

      const myResponse = reqObj.responses.find(
        (r) => String(r.orgId?._id || r.orgId) === String(orgId)
      );

      return {
        ...reqObj,
        myResponse, // 👈 send only this org's response
      };
    });

    res.json({ success: true, requests: formattedRequests });

  } catch (err) {
    console.error("Error fetching org history:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};






// Hospital sees all pledged responses for its requests
export const hospitalActionOnResponse = async (req, res) => {
  try {
    const { requestId, responseId } = req.params;
    const { action, fulfilledDetails } = req.body;

    /* ---------------- VALIDATE ACTION ---------------- */
    if (!["approved", "rejected", "fulfilled"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    const request = await HospitalRequest.findById(requestId);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    const response = request.responses.id(responseId);
    if (!response) {
      return res.status(404).json({ message: "Response not found" });
    }

    /* ================= APPROVE ================= */
    if (action === "approved") {
      response.status = "approved";
      response.respondedAt = new Date();

      // ✅ ALWAYS calculate units from pledgeUnits
   if (response.pledgeUnits && Object.keys(response.pledgeUnits).length > 0){
  const pledgeObj =
    typeof response.pledgeUnits.toObject === "function"
      ? response.pledgeUnits.toObject()
      : response.pledgeUnits;

  response.units = Object.values(pledgeObj).reduce(
    (sum, v) => sum + Number(v || 0),
    0
  );
}

    }

    /* ================= REJECT ================= */
    if (action === "rejected") {
      response.status = "rejected";
      response.respondedAt = new Date();
    }

    /* ================= FULFILL ================= */
    if (action === "fulfilled") {
      if (
        !fulfilledDetails ||
        !fulfilledDetails.fulfilledUnits ||
        Object.keys(fulfilledDetails.fulfilledUnits).length === 0
      ) {
        return res
          .status(400)
          .json({ message: "Fulfilled units required" });
      }

      const totalUnits = Object.values(
        fulfilledDetails.fulfilledUnits
      ).reduce((sum, v) => sum + Number(v || 0), 0);

      response.fulfilledUnits = fulfilledDetails.fulfilledUnits;
      response.units = totalUnits;
      response.receivedBy = fulfilledDetails.receivedBy || "";
      response.remarks = fulfilledDetails.remarks || "";
      response.fulfillmentMethod =
        fulfilledDetails.fulfillmentMethod || "pickup";
      response.deliveryDate = fulfilledDetails.deliveryDate || null;
      response.fulfilledAt = new Date();
      response.status = "fulfilled";
    }


    if (action === "fulfilled") {
  request.status = "fulfilled";
} else if (action === "approved") {
  request.status = "approved";
} else if (action === "rejected") {
  request.status = "rejected";
}

/* 🔥 IMPORTANT: mark nested changes */
request.markModified("responses");

    await request.save();

 


    /* ---------------- NOTIFICATION ---------------- */
    await Notification.create({
      title: `Pledge ${action}`,
      message: `Hospital has ${action} your pledge`,
      receiver: response.orgId,
      relatedRequest: requestId,
      createdBy: req.user._id,
    });

    const updatedRequest = await HospitalRequest.findById(requestId).populate(
      "responses.orgId",
      "fullName email phone"
    );

    res.json({
      success: true,
      message: `Response ${action} successfully`,
      request: updatedRequest,
    });
  } catch (err) {
    console.error("Hospital Action Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const listHospitalHistory = async (req, res) => {
  try {
    const hospitalId = req.user._id;

    const requests = await HospitalRequest.find({
      requestedBy: hospitalId,
      status: { $in: ["fulfilled", "cancelled" , "rejected"] } // ✅ correct logic
    })
      .populate("responses.orgId", "fullName phone email")
      .sort({ updatedAt: -1 });

    res.json({ success: true, requests });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const listHospitalPledgedResponses = async (req, res) => {
  try {
    const hospitalId = req.user._id;

    const requests = await HospitalRequest.find({
      requestedBy: hospitalId,
      "responses.status": { $in: ["pledged", "approved",] },
    })
      .populate("responses.orgId", "fullName email phone organizationName")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch pledged responses" });
  }
};

export const getDonorsRequestResponses = async (req, res) => {
  try {
    const { requestId } = req.params;


    console.log("Fetching donors for:", requestId);

    const responses = await DonationResponse.find({
      request: requestId,
        status: "accepted",
    }).populate("donor", "fullName phone bloodGroup location");

    res.json({ success: true, responses });
  } catch (err) {
    console.error("❌ ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};




export const updateDonationResponse = async (req, res) => {
  try {
    const { responseId } = req.params;
    const { action, fulfilledDetails } = req.body;

    /* ---------------- VALIDATION ---------------- */
    if (!["accept", "reject", "complete"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    /* ---------------- FIND RESPONSE ---------------- */
    const response = await DonationResponse.findById(responseId)
      .populate("donor", "fullName email")
      .populate("request");

    if (!response) {
      return res.status(404).json({ message: "Response not found" });
    }

    const request = response.request;

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    /* ---------------- CHECK ACTIVE REQUEST ---------------- */
    if (request.status === "completed") {
      return res.status(400).json({
        message: "Request already completed",
      });
    }

    const donorId = response.donor._id;

    /* ======================================================
       1. ACCEPT → MOVE TO IN_PROGRESS
    ====================================================== */
    if (action === "accept") {
      response.status = "in_progress";
      response.respondedAt = new Date();

      // calculate units from pledge if available
      if (response.pledgeUnits && Object.keys(response.pledgeUnits).length > 0) {
        const pledgeObj =
          typeof response.pledgeUnits.toObject === "function"
            ? response.pledgeUnits.toObject()
            : response.pledgeUnits;

        response.units = Object.values(pledgeObj).reduce(
          (sum, v) => sum + Number(v || 0),
          0
        );
      }
    }

    /* ======================================================
       2. REJECT → FINAL STATE
    ====================================================== */
    if (action === "reject") {
      response.status = "rejected";
      response.respondedAt = new Date();
    }

    /* ======================================================
       3. COMPLETE → FINAL DONATION DONE
    ====================================================== */
    if (action === "complete") {
      if (
        !fulfilledDetails ||
        !fulfilledDetails.fulfilledUnits ||
        Object.keys(fulfilledDetails.fulfilledUnits).length === 0
      ) {
        return res.status(400).json({
          message: "Fulfilled units required",
        });
      }

      const totalUnits = Object.values(
        fulfilledDetails.fulfilledUnits
      ).reduce((sum, v) => sum + Number(v || 0), 0);

      response.fulfilledUnits = fulfilledDetails.fulfilledUnits;
      response.units = totalUnits;
      response.receivedBy = fulfilledDetails.receivedBy || "";
      response.remarks = fulfilledDetails.remarks || "";
      response.fulfillmentMethod =
        fulfilledDetails.fulfillmentMethod || "pickup";
      response.deliveryDate = fulfilledDetails.deliveryDate || null;

      response.status = "completed";
      response.completedAt = new Date();
    }

    /* ---------------- SAVE RESPONSE ---------------- */
    await response.save();

    /* ======================================================
       UPDATE REQUEST STATUS (IMPORTANT)
    ====================================================== */

   if (action === "complete") {
  // check how many completed donors
  const completedCount = await DonationResponse.countDocuments({
    request: request._id,
    status: "completed",
  });

  if (completedCount >= request.requiredUnits) {
    request.status = "completed";
  }
}

    await request.save();

    /* ======================================================
       NOTIFICATION
    ====================================================== */

    const messageMap = {
      accept: "Your donation request has been accepted and is in progress",
      reject: "Your donation request has been rejected",
      complete: "Your donation has been marked as completed",
    };

    await createNotification({
      title: "Donation Request Update",
      message: messageMap[action],
      receiver: donorId,
      relatedRequest: request._id,
      createdBy: req.user._id,
      type: "donation_update",
    });

    /* ---------------- SOCKET ---------------- */
    io.to(donorId.toString()).emit("new-notification", {
      message: messageMap[action],
      requestId: request._id,
      type: "donation_update",
    });

    /* ---------------- RESPONSE ---------------- */
    return res.json({
      success: true,
      message: `Response ${action}ed successfully`,
      response,
    });

  } catch (err) {
    console.error("❌ Donation Controller Error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};



export const getActiveDonations = async (req, res) => {
  try {
    const hospitalId = req.user._id;

    const requests = await DonationResponse.find({
      
      status : "in_progress",
    })
      .populate("donor", "fullName email phone")
      .populate("request")
      .sort({ updatedAt: -1 });

  

    res.json({
      success: true,
      requests,
    });

  } catch (err) {
    console.error("❌ Active Donation Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};



export const getDonationHistory = async (req, res) => {
  try {
    const hospitalId = req.user._id;

    const responses = await DonationResponse.find({
      hospital: hospitalId, // ✅ DIRECT FILTER
      status: { $in: ["rejected", "completed"] },
    })
      .populate("donor", "fullName email phone")
      .populate("request")
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      responses,
    });

  } catch (err) {
    console.error("❌ History Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const cancelRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const request = await HospitalRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    request.status = "cancelled";
    await request.save();

    res.json({
      success: true,
      message: "Request moved to history",
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


export const completeDonation = async (req, res) => {
  try {
    const hospitalId = req.user._id;
    const { id } = req.params;

    const response = await DonationResponse.findById(id).populate("request");

    if (!response) {
      return res.status(404).json({ message: "Response not found" });
    }

    // ✅ FIXED CHECK
    if (
      !response.request ||
      response.request.requestedBy.toString() !== hospitalId.toString()
    ) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    response.status = "completed";
    response.completedAt = new Date();

    await response.save();

    res.json({
      success: true,
      response,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};