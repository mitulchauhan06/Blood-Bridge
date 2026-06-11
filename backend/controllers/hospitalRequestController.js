import HospitalRequest from "../models/hospitalRequestModel.js"; // make sure file name matches
import User from "../models/userModel.js";
import Donation from "../models/Donation.js";
import Camp from "../models/campsModel.js";

import DonationResponse from "../models/DonationResponse.js";
import OrganizationResponse from "../models/OrganizationResponse.js";
import Notification from "../models/notificationModel.js";
import mongoose from "mongoose";
//import { sendNotificationToUser } from "../socket/socket.js";
import { createNotification } from "../utils/notificationService.js";

import { io } from "../socket/socket.js";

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
      $maxDistance: 10000, 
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

    // res.json({ success: true, requests });

    const formattedRequests = requests.map((reqDoc) => {
  const reqObj = reqDoc.toObject();

  const bloodRequirements = (reqObj.bloodGroups || []).map((bg) => {
    const required = reqObj.unitsRequired?.[bg] || 0;

    let pledged = 0;
    let fulfilled = 0;

    (reqObj.responses || []).forEach((response) => {
      // pledged units
      if (
        ["pledged", "approved", "fulfilled"].includes(response.status)
      ) {
        pledged += response.pledgeUnits?.[bg] || 0;
      }

      // fulfilled units
      if (response.status === "fulfilled") {
        fulfilled += response.fulfilledUnits?.[bg] || 0;
      }
    });

    return {
      bloodGroup: bg,
      required,
      pledged,
      fulfilled,
      remaining: Math.max(required - fulfilled, 0),
    };
  });

  return {
    ...reqObj,
    bloodRequirements,
  };
});

res.json({
  success: true,
  requests: formattedRequests,
});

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
    const status = req.query.status || "open";

    const query = {
      requestedBy: hospitalId,
      status,

    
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

   
       /* =======================================================
       VALIDATE BLOOD GROUPS + UNITS
    ======================================================= */

    if (
      pledgeUnits &&
      typeof pledgeUnits === "object" &&
      Object.keys(pledgeUnits).length > 0
    ) {
      const allowedGroups = Array.isArray(request.bloodGroups)
        ? request.bloodGroups
        : [];

      for (const [bg, value] of Object.entries(pledgeUnits)) {
        if (!allowedGroups.includes(bg)) {
          return res.status(400).json({
            message: `Invalid blood group '${bg}'`,
          });
        }

        const units = Number(value);

        if (isNaN(units) || units < 1) {
          return res.status(400).json({
            message: `Invalid units for ${bg}`,
          });
        }

        pledgeUnits[bg] = units;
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




     let existingResponse = await OrganizationResponse.findOne({
      orgId,
      requestId,
    });

    const now = new Date();



    if (existingResponse && existingResponse.status === "pledged" && action === "pledge") {
  const same =
    JSON.stringify(existingResponse.pledgeUnits) === JSON.stringify(pledgeUnits);

  if (same) return res.json({ success: true, message: "Already pledged" });
}
  


   
    if (existingResponse) {
      if (action === "pledge") {
        existingResponse.pledgeUnits = pledgeUnits;

        existingResponse.units = Object.values(
          pledgeUnits || {}
        ).reduce((a, b) => a + b, 0);

        existingResponse.pledgeTill = pledgeTillDate;

        existingResponse.status = "pledged";
      } else {
        existingResponse.pledgeUnits = {};

        existingResponse.units = 0;

        existingResponse.pledgeTill = null;

        existingResponse.status = "rejected";
      }

      existingResponse.note =
        req.body.note || existingResponse.note || "";

      existingResponse.respondedAt = now;

      await existingResponse.save();
    }

       
       

       
       

         
       
        

     else {
      existingResponse = await OrganizationResponse.create({
        orgId,
        requestId,

        pledgeUnits:
          action === "pledge" ? pledgeUnits : {},

        units:
          action === "pledge"
            ? Object.values(pledgeUnits || {}).reduce(
                (a, b) => a + b,
                0
              )
            : 0,

        pledgeTill:
          action === "pledge"
            ? pledgeTillDate
            : null,

        note: req.body.note || "",

        status:
          action === "pledge"
            ? "pledged"
            : "rejected",

        archivedByOrg: false,

        respondedAt: now,
      });
    }


   

     const orgResponses = await OrganizationResponse.find({
      requestId,
      status: "pledged",
    });

    const orgTotal = orgResponses.reduce((sum, r) => {
      return sum + (r.units || 0);
    }, 0);

    request.totalPledgedUnits = orgTotal;

    await request.save();


  
  


      let notificationMessage = "";

    if (
      action === "pledge" &&
      existingResponse.pledgeUnits &&
      Object.keys(existingResponse.pledgeUnits).length
    ) {
      const parts = Object.entries(
        existingResponse.pledgeUnits
      ).map(([g, u]) => `${g}:${u}`);

      notificationMessage = `${req.user.fullName} pledged ${parts.join(
        ", "
      )}`;
    } else if (action === "reject") {
      notificationMessage = `${req.user.fullName} rejected your request.`;
    }

   
        await Notification.create({
      title: `Organization ${
        action === "pledge"
          ? "Pledged"
          : "Rejected"
      } Your Request`,

      message: notificationMessage,

      type: "request",

      receiver: request.requestedBy,

      relatedRequest: request._id,

      createdBy: orgId,
    });




      if (global.io) {
      global.io
        .to(request.requestedBy.toString())
        .emit("hospital_notification", {
          requestId,

          orgId,

          pledgeUnits:
            existingResponse.pledgeUnits || {},

          units: existingResponse.units || 0,

          pledgeTill:
            existingResponse.pledgeTill || null,

          action,

          note: existingResponse.note || "",
        });
    }

    
   
   

    // Return updated request (populate org info for responses if desired)
    const updated = await HospitalRequest.findById(requestId)
     
      .populate("requestedBy", "fullName phone email address");

    return res.json({ success: true, request: updated ,  orgResponse: existingResponse, });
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

    const request = await OrganizationResponse.findById(requestId);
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

    const requests = await OrganizationResponse.find({
    
       
          orgId: orgId,
          status: { $in: ["pledged", "approved"] },
          archivedByOrg: { $ne: true }  
        
      
    })
      .populate("requestId")
      .populate("orgId", "fullName phone email address")
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};












export const listRejectedRequests = async (req, res) => {
  try {
    const orgId = new mongoose.Types.ObjectId(req.user._id);

    /* =========================
       1. ORG REQUEST HISTORY
    ========================= */

    const responses = await OrganizationResponse.find({
      orgId,
      archivedByOrg: { $ne: true },

      status: {
        $in: ["rejected", "fulfilled", "completed"],
      },
    })
      .populate({
        path: "requestId",
        populate: {
          path: "requestedBy",
          select: "fullName phone email address",
        },
      })
      .sort({ updatedAt: -1 });

    const formattedRequests = responses.map((responseDoc) => {
      const response = responseDoc.toObject();

      const request = response.requestId;

      const totalRequestedUnits = Object.values(
  request?.unitsRequired instanceof Map
    ? Object.fromEntries(request.unitsRequired)
    : request?.unitsRequired || {}

      ).reduce((sum, v) => sum + Number(v || 0), 0);

      const totalFulfilledUnits = Object.values(
        response.fulfilledUnits instanceof Map
          ? Object.fromEntries(response.fulfilledUnits)
          : response.fulfilledUnits || {}
      ).reduce((sum, v) => sum + Number(v || 0), 0);

      return {
        id: response._id,

        type: request?.requestType || "organization",

        hospital: request?.requestedBy,

        bloodGroups: request?.bloodGroups || [],

        requestedUnits:
  request?.unitsRequired instanceof Map
    ? Object.fromEntries(request.unitsRequired)
    : request?.unitsRequired || {},
        totalRequestedUnits,

        fulfilledUnits: response.fulfilledUnits || {},
        totalFulfilledUnits,

        status: response.status,

        requestedAt:
          request?.requestDate || request?.createdAt,

        fulfilledAt: response.fulfilledAt || null,

        neededBefore: request?.neededBefore,
      };
    });

    /* =========================
       2. CAMP HISTORY
    ========================= */

    const camps = await Camp.find({
      createdBy: orgId,
    }).sort({ createdAt: -1 });

    const formattedCamps = await Promise.all(
      camps.map(async (camp) => {

        
        const donations = await Donation.find({
          camp: camp._id,
        });

        const totalDonors = donations.length;

        const totalUnits = donations.reduce(
          (sum, d) => sum + Number(d.volumeMl || 0),
          0
        );

        return {
  _id: camp._id,

  type: "camp",

  campName: camp.campName,

  fullAddress: camp.fullAddress,

  city: camp.city,
  state: camp.state,

  startDate: camp.startDate,
  endDate: camp.endDate,

  createdAt: camp.createdAt,

  totalDonors,
  totalUnits,

  status: camp.status || "completed",
};
      })
    );

    /* =========================
       3. FINAL RESPONSE
    ========================= */

    res.json({
      success: true,
      emergency: formattedRequests,
      camps: formattedCamps,
    });

  } catch (err) {
    console.error("Error fetching org history:", err);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// Hospital sees all pledged responses for its requests
export const hospitalActionOnResponse = async (req, res) => {
  try {

    

    const { requestId, responseId } = req.params;
    const { action, fulfilledDetails } = req.body;



    /* ---------------- VALIDATE ---------------- */
    if (!["approved", "rejected", "fulfilled"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    /* ---------------- GET RESPONSE ---------------- */
    const response = await OrganizationResponse.findById(responseId);

    if (!response) {
      return res.status(404).json({ message: "Response not found" });
    }

    if (response.requestId.toString() !== requestId) {
      return res.status(400).json({ message: "Request mismatch" });
    }

    if (response.requestId.status === "cancelled") {
  return res.status(400).json({
    message: "This request has been cancelled"
  });
}

    /* ================= APPROVE ================= */
     if (action === "approved") {
  response.status = "approved";
  response.respondedAt = new Date();

  const pledgeObj =
    response.pledgeUnits?.toObject?.() || response.pledgeUnits || {};

  response.units = safeSumUnits(pledgeObj);
}

    /* ================= REJECT ================= */
    if (action === "rejected") {
      response.status = "rejected";
      response.respondedAt = new Date();
    }

    /* ================= FULFILL ================= */
     if (action === "fulfilled") {
  if (!fulfilledDetails?.fulfilledUnits) {
    return res.status(400).json({ message: "Fulfilled units required" });
  }

  const totalUnits = safeSumUnits(fulfilledDetails.fulfilledUnits);

  response.fulfilledUnits = fulfilledDetails.fulfilledUnits;
  response.units = totalUnits;
  response.receivedBy = fulfilledDetails.receivedBy || "";
  response.remarks = fulfilledDetails.remarks || "";
  response.fulfillmentMethod = fulfilledDetails.fulfillmentMethod || "pickup";
  response.deliveryDate = fulfilledDetails.deliveryDate || null;
  response.fulfilledAt = new Date();
  response.status = "fulfilled";
}

    await response.save();

    /* ================= UPDATE REQUEST TOTAL ================= */
    const allResponses = await OrganizationResponse.find({
      requestId: requestId,
     
    });


     

const totalFulfilledUnits = allResponses
  .filter(r => r.status === "fulfilled")
  .reduce((sum, r) => sum + (r.units || 0), 0);
    

    const updatedRequest = await HospitalRequest.findByIdAndUpdate(
      requestId,
      { totalFulfilledUnits },
      { new: true }
    );

    /* ---------------- NOTIFICATION ---------------- */
    await Notification.create({
      title: `Pledge ${action}`,
      message: `Hospital has ${action} your pledge`,
      receiver: response.orgId,
      relatedRequest: requestId,
      createdBy: req.user._id,
    });

    res.json({
      success: true,
      message: `Response ${action} successfully`,
      request: updatedRequest,
      response,
    });

  } catch (err) {
    console.error("Hospital Action Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};







// export const listHospitalHistory = async (req, res) => {
//   try {
//     const hospitalId = req.user._id;

//     const requests = await OrganizationResponse.find({
//       requestedBy: hospitalId,
//       status: { $in: ["fulfilled", "cancelled" , "rejected"] } // ✅ correct logic
//     })
//       .populate("responses.orgId", "fullName phone email")
//       .sort({ updatedAt: -1 });

//     res.json({ success: true, requests });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };


export const listHospitalHistory = async (req, res) => {
  try {
    const hospitalId = req.user._id;

    /* =========================
       ORGANIZATION HISTORY
    ========================= */

    const responses = await OrganizationResponse.find({
      status: {
        $in: ["fulfilled", "rejected", "completed"],
      },
    })
      .populate("orgId", "fullName email phone")
      .populate({
        path: "requestId",
        match: { requestedBy: hospitalId }, // only this hospital requests
      })
      .sort({ updatedAt: -1 });

    // remove null requestId after populate match
    const filteredResponses = responses.filter(
      (r) => r.requestId
    );

    const formattedHistory = filteredResponses.map((response) => {
      const request = response.requestId;

      const requestedUnits =
        request.unitsRequired instanceof Map
          ? Object.fromEntries(request.unitsRequired)
          : request.unitsRequired || {};

      const fulfilledUnits =
        response.fulfilledUnits instanceof Map
          ? Object.fromEntries(response.fulfilledUnits)
          : response.fulfilledUnits || {};

      const totalRequestedUnits = Object.values(
        requestedUnits
      ).reduce((sum, v) => sum + Number(v || 0), 0);

      const totalFulfilledUnits = Object.values(
        fulfilledUnits
      ).reduce((sum, v) => sum + Number(v || 0), 0);

      return {
        id: response._id,

        requestId: request._id,

        requestType: request.requestType,

        organization: response.orgId,

        bloodGroups: request.bloodGroups || [],

        requestedUnits,
        fulfilledUnits,

        totalRequestedUnits,
        totalFulfilledUnits,

        status: response.status,

        requestedAt:
          request.requestDate || request.createdAt,

        fulfilledAt: response.fulfilledAt || null,

        neededBefore: request.neededBefore,

        receivedBy: response.receivedBy || null,

        fulfillmentMethod:
          response.fulfillmentMethod || null,

        remarks: response.remarks || "",
      };
    });

    res.json({
      success: true,
      requests: formattedHistory,
    });

  } catch (err) {
    console.error("Hospital org history error:", err);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};




export const listHospitalPledgedResponses = async (req, res) => {
  try {

  const hospitalId = req.user._id;


    // 2. Find responses for those requests
    const responses = await OrganizationResponse.find({
     
      status: { $in: ["pledged", "approved"] },
    })
      .populate("orgId")
      .populate("requestId");


       const filteredResponses = responses.filter(
      (r) =>
        r.requestId?.requestedBy?.toString() === hospitalId.toString()
    );


    console.log("Hospital ID:", hospitalId);
console.log("Responses found:", responses.length);
console.log("Filtered responses:", filteredResponses.length);

    res.json({
      success: true,
      responses : filteredResponses,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch pledged responses",
    });
  }
};



export const getDonorsRequestResponses = async (req, res) => {
  try {
    const { requestId } = req.params;


    console.log("Fetching donors for:", requestId);

    const responses = await DonationResponse.find({
      request: requestId,
        status: "pending",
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
      response.status = "accepted";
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
      hospital: hospitalId,
      status : "accepted",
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
      hospital: hospitalId, 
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

    
    if (request.status === "cancelled") {
      return res.status(400).json({ message: "Request already cancelled" });
    }

    
    request.status = "cancelled";
    request.cancelledAt = new Date();

    await request.save();


    const responses = await OrganizationResponse.find({
      requestId: requestId,
    });

   
    for (const r of responses) {
      await Notification.create({
        title: "Request Cancelled",
        message: "Hospital has cancelled a blood request",
        receiver: r.orgId,
        relatedRequest: requestId,
        createdBy: req.user._id,
      });
    }

    res.json({
      success: true,
      message: "Request cancelled successfully",
    });

  } catch (err) {
    console.error("Cancel Request Error:", err);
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

    // ✅ Authorization Check
    if (
      !response.request ||
      response.request.requestedBy.toString() !== hospitalId.toString()
    ) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // ✅ Prevent duplicate completion
    if (response.status === "completed") {
      return res.status(400).json({
        message: "Donation already completed",
      });
    }

    // ✅ Update donor response
    response.status = "completed";
    response.completedAt = new Date();

    await response.save();

    // ✅ Recalculate total fulfilled units
    const completedResponses = await DonationResponse.find({
      request: response.request._id,
      status: "completed",
    });

    const totalFulfilledUnits = completedResponses.reduce(
      (sum, item) => sum + (item.units || 0),
      0
    );

    // ✅ Update main hospital request
    const updatedRequest = await HospitalRequest.findByIdAndUpdate(
      response.request._id,
      { totalFulfilledUnits },
      { new: true }
    );

    res.json({
      success: true,
      response,
      request: updatedRequest,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};






