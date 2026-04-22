// controllers/orgController.js

import User from "../models/userModel.js";
import requestModel from "../models/DonorRequestModel.js";
import Camps from "../models/campModel.js";
import CampRegistration from "../models/CampRegistration.js";
import Donation from "../models/Donation.js";
import { createNotification } from "../utils/notificationService.js";
import Notification from "../models/notificationModel.js";
import HospitalRequest from "../models/hospitalRequestModel.js";
// ------------------- GET ORG PROFILE -------------------
export const getOrgProfile = async (req, res) => {
  try {
    const profile = await User.findById(req.user.id).select("-password");

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching organization profile",
      error,
    });
  }
};


// it is use to get all requests for camps created by the organization
export const getOrgRequests = async (req, res) => {
  try {
    const orgId = req.user._id;

    const requests = await HospitalRequest.find({
      $or: [
        { status: "open" }, // show open requests
        { "responses.orgId": orgId } // OR org already responded
      ]
    })
    .sort({ createdAt: -1 });

    // 🔥 Attach org-specific status
    const formatted = requests.map((reqDoc) => {
      const reqObj = reqDoc.toObject();

      const orgResponse = reqObj.responses?.find(
        (r) => String(r.orgId) === String(orgId)
      );

      let orgStatus = "open";

      if (orgResponse) {
        orgStatus = orgResponse.status; // pledged / rejected
      } else if (reqObj.status === "cancelled") {
        orgStatus = "cancelled";
      }

      return {
        ...reqObj,
        orgStatus, 
      };
    });

    res.json({
      success: true,
      requests: formatted,
    });
  } catch (err) {
    console.error("getOrgRequests error:", err);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
// ------------------- UPDATE ORG PROFILE -------------------
export const updateOrgProfile = async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.user.id,
      req.body,
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Organization profile updated successfully",
      updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating organization profile",
      error,
    });
  }
};


// MARK REGISTRATION AS DONATED
export const markRegistrationAsDonated = async (req, res) => {
  try {
    const { id } = req.params;
    const { hemoglobin, notes , volumeMl} = req.body;

    const registration = await CampRegistration.findById(id)
      .populate("user")
      .populate("camp");

    if (!registration) {
      return res.status(404).json({ success: false, message: "Registration not found" });
    }

    if (registration.status !== "approved") {
      return res.status(400).json({ success: false, message: "Only approved donors can be marked as donated" });
    }

    // CREATE DONATION RECORD
    const donation = await Donation.create({
      user: registration.user._id,
      camp: registration.camp._id,
      registration: registration._id,
      organization: req.user.id,
      bloodGroup: registration.user.bloodGroup,
      hemoglobin,
      volumeMl,
      notes,
      donatedAt: new Date(),
      createdBy: req.user.id
    });

    // UPDATE REGISTRATION STATUS
    registration.status = "donated";
    await registration.save();

    // UPDATE USER DONATION HISTORY
    await User.findByIdAndUpdate(registration.user._id, {
      $inc: { totalDonations: 1 },
      lastDonationDate: new Date(),
    });

    // SEND NOTIFICATION TO DONOR
   
await Notification.create({
  title: "Donation Successful",
  message: `Your donation for ${registration.camp.campName} has been successfully recorded.`,
  type: "system",                           // MUST be camp | request | system
  receiver: registration.user._id,          // correct field
  targetRole: null,                         // because individual notification
  createdBy: req.user.id                    // required field
});


    return res.json({ success: true, message: "Donation recorded", donation });

  } catch (error) {
    console.error("Donation error:", error);
    return res.status(500).json({ success: false, message: "Server error", error });
  }
};


export const approveRegistration = async (req, res) => {
  try {
    const { id } = req.params;

    const registration = await CampRegistration.findById(id)
      .populate("user")
      .populate("camp");

    if (!registration) {
      return res.status(404).json({ success: false, message: "Registration not found" });
    }

    registration.status = "approved";
    await registration.save();

    // SEND APPROVAL NOTIFICATION
    await Notification.create({
      title: "Registration Approved",
      message: `Your registration for ${registration.camp.campName} has been approved. Please follow the instructions and visit the camp on time.`,
      type: "system",
      receiver: registration.user._id,
      targetRole: null,
      createdBy: req.user.id
    });

    res.json({ success: true, message: "Registration approved" });

  } catch (error) {
    console.error("Approval error:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};



export const rejectRegistration = async (req, res) => {
  try {
    const { id } = req.params;

    const registration = await CampRegistration.findById(id)
      .populate("user")
      .populate("camp");

    if (!registration) {
      return res.status(404).json({ success: false, message: "Registration not found" });
    }

    registration.status = "rejected";
    await registration.save();

    // SEND REJECTION NOTIFICATION
    await Notification.create({
      title: "Registration Rejected",
      message: `Your registration for ${registration.camp.campName} has been rejected. Please contact the organization for more details.`,
      type: "system",
      receiver: registration.user._id,
      targetRole: null,
      createdBy: req.user.id
    });

    res.json({ success: true, message: "Registration rejected" });

  } catch (error) {
    console.error("Rejection error:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};



export const deleteHistory = async (req, res) => {
  try {
    const { requestId } = req.params;
    const orgId = idStr(req.user._id);

    const request = await HospitalRequest.findById(requestId);
    if (!request) return res.status(404).json({ success: false, message: "Request not found" });

    const response = request.responses.find((r) => idStr(r.orgId) === orgId);
    if (!response) return res.status(404).json({ success: false, message: "Org response not found on that request" });

    // Archive only
    response.archivedByOrg = true;

    await request.save();

    return res.json({ success: true, message: "Moved to archive successfully (not deleted)." });
  } catch (err) {
    console.error("deleteHistory:", err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message || err });
  }
};



// ----------------------------
// ARCHIVE REQUEST FOR ORG ONLY
export const archiveForOrg = async (req, res) => {
  try {
    const { requestId } = req.params;
    const orgId = req.user._id;

    const request = await HospitalRequest.findOneAndUpdate(
      {
        _id: requestId,
        "responses.orgId": orgId,
      },
      {
        $set: { "responses.$.archivedByOrg": true },
      },
      { new: true }
    );

    if (!request) {
      return res
        .status(404)
        .json({ success: false, message: "Request not found" });
    }

    res.json({
      success: true,
      message: "Archived successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
