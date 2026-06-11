


import Camps from "../models/campsModel.js";
import Request from "../models/DonorRequestModel.js";
import CampRegistration from "../models/CampRegistration.js";
import User from "../models/userModel.js";
import { createNotification } from "../utils/notificationService.js";
import HospitalRequest from "../models/hospitalRequestModel.js";
import DonationResponse from "../models/DonationResponse.js";
import { io } from "../socket/socket.js";
import { getDistance } from "../utils/distance.js";




export const getCamps = async (req, res) => {
  try {
    const user = req.user; 
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    /* ---------------- ACTIVE CAMPS ---------------- */
    const allCamps = await Camps.find({
      status: "Upcoming",
      $or: [
        { isMultiDay: false, startDate: { $gte: today } },
        { isMultiDay: true, endDate: { $gte: today } }
      ]
    });



    const now = new Date();

const activeCamps = allCamps.filter((camp) => {
  const start = new Date(`${camp.startDate.toISOString().split("T")[0]}T${camp.startTime}`);
  const end = new Date(
    camp.isMultiDay && camp.endDate
      ? `${camp.endDate.toISOString().split("T")[0]}T${camp.endTime}`
      : `${camp.startDate.toISOString().split("T")[0]}T${camp.endTime}`
  );

  return end >= now; 
});

          let recommendedCamps = [];

if (user?.location?.coordinates) {
  const [userLng, userLat] = user.location.coordinates;

  const normalize = (bg) => bg.replace("−", "-").trim().toUpperCase();

  recommendedCamps = activeCamps.filter((camp) => {
    if (!camp.geoCoordinates?.lat || !camp.geoCoordinates?.lng) return false;

   

    const bloodMatch = camp.bloodGroupsNeeded
      .map(normalize)
      .includes(normalize(user.bloodGroup));



    const distance = getDistance(
      [userLng, userLat],
      [camp.geoCoordinates.lng, camp.geoCoordinates.lat]
    );

    console.log("User:", user.bloodGroup);
console.log("Camp needs:", camp.bloodGroupsNeeded);
console.log("Match:", bloodMatch);

    console.log("Distance:", distance);

    return bloodMatch && distance <= 50;
  });
}



    res.status(200).json({
      success: true,
      recommendedCamps,
      allCamps : activeCamps,        
    });

  } catch (error) {
    console.error("Get Camps Error:", error);
    res.status(500).json({ message: "Server Error", error });
  }
};







export const getAllDonors = async (req, res) => {
  try {
    const donors = await User.find({ role: "donor" }).select("-password");
    res.status(200).json(donors);
  } catch (error) {
    res.status(500).json({ message: "Error fetching donors", error });
  }
};



export const requestBlood = async (req, res) => {
  try {
    const newRequest = await Request.create({
      user: req.user._id,
      ...req.body,
    });

    await createNotification({
      message: `New blood request from ${req.user.fullName}`,
      createdBy: req.user._id,
      targetRole: "organization",
    });

    res.status(201).json(newRequest);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};


export const getProfile = async (req, res) => {
  try {
    const profile = await User.findById(req.user._id).select("-password");
    res.status(200).json(profile);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};


export const updateProfile = async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      req.body,
      { new: true }
    );

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};



// GET camp details
export const getCampDetails = async (req, res) => {
  try {
    const camp = await Camps.findById(req.params.id);

    if (!camp)
      return res.status(404).json({ success: false, message: "Camp not found" });

    res.status(200).json({ success: true, camp });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// REGISTER for camp
export const registerForCamp = async (req, res) => {
  try {
    const camp = await Camps.findById(req.params.id);

    if (!camp)
      return res.status(404).json({ success: false, message: "Camp not found" });

    // Check dup
    const existing = await CampRegistration.findOne({
      user: req.user._id,
      camp: camp._id,
    });

    if (existing)
      return res.status(400).json({ success: false, message: "Already registered" });

    const registration = await CampRegistration.create({
      user: req.user._id,
      camp: camp._id,
    });

    if (camp.createdBy) {
      await createNotification({
        title: "New Camp Registration",
        message: `${req.user.fullName} registered for ${camp.campName}`,
        createdBy: req.user._id,
        receiver: camp.createdBy,
        relatedCamp: camp._id,
      });
    }

    res.status(201).json({
      success: true,
      message: "Registered successfully",
      registration,
    });

  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// SAVE CAMP
export const saveCamp = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.savedCamps) user.savedCamps = [];

    if (!user.savedCamps.includes(req.params.id)) {
      user.savedCamps.push(req.params.id);
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: "Camp saved successfully",
    });

  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// CHECK registration
export const checkRegistration = async (req, res) => {
  try {
    const campId = req.params.id;

    const camp = await Camps.findById(campId);
    if (!camp)
      return res.status(404).json({ success: false, message: "Camp not found" });

    const exists = await CampRegistration.findOne({
      user: req.user._id,
      camp: campId,
    });

    return res.status(200).json({ success: true, registered: !!exists });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const getDonorRequests = async (req, res) => {
  try {

      console.log("🔥 CONTROLLER HIT");

    res.set("Cache-Control", "no-store");
    const donor = await User.findById(req.user._id);

    if (!donor) {
      return res.status(404).json({ message: "Donor not found" });
    }

       console.log("Donor Blood Group:", donor.bloodGroup);
    console.log("Donor Location:", donor.location);

    if (!donor.location || !donor.location.coordinates) {
      return res.status(400).json({ message: "Donor location not set" });
    }

    // 🔥 Find matching emergency requests
    const requests = await HospitalRequest.find({
      requestType: "emergency",
      status: "open",
     bloodGroups: { $in: [donor.bloodGroup] },
      neededBefore: { $gte: new Date() },
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: donor.location.coordinates,
          },
          $maxDistance: 50000, // 10 KM
        },
      },
    })
      .populate("requestedBy", "fullName phone address")
      .sort({ createdAt: -1 });

      console.log("Matched Requests:", requests.length);

    res.json({ success: true, requests });



  } catch (err) {
    console.error("Donor request fetch error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const respondToEmergencyRequest = async (req, res) => {
  try {
    const donorId = req.user._id;
    const {requestId} = req.params;

    console.log(" Donate clicked ");

        const request = await HospitalRequest.findById(requestId);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!request.requestedBy) {
  return res.status(400).json({
    message: "Invalid request: hospital not found",
  });
}

    // 2. Prevent duplicate response
    const alreadyResponded = await DonationResponse.findOne({
      donor: donorId,
      request: requestId,
    });

    if (alreadyResponded) {
      return res.status(400).json({
        message: "You already responded to this request",
      });
    }


    console.log("BODY:", req.body);
console.log("UNITS:", req.body.units);


    
    const units = Number(req.body.units);

if (isNaN(units) || units < 1) {
  return res.status(400).json({
    message: "Valid units required",
  });
}

    // 3. Create response
    const response = await DonationResponse.create({
      donor: donorId,
      request: requestId,
       hospital: request.requestedBy,
      bloodGroup: req.user.bloodGroup,
       units: req.body.units || 1,
      status: "pending",
    });

    // 4. Notify hospital
   const notification =  await createNotification({
      title: "Donor Accepted Request",
      message: `${req.user.fullName} is ready to donate ${req.user.bloodGroup}`,
      receiver: request.requestedBy,
      relatedRequest: request._id,
      createdBy: donorId,
      type: "donation",
    });




    request.totalPledgedUnits =
  (request.totalPledgedUnits || 0) + Number(req.body.units || 1);

await request.save();

    console.log("📡 Emitting to:", request.requestedBy.toString());

      io.to(request.requestedBy.toString()).emit("new-notification", {
  message: notification.message,
  relatedRequest: request._id,
  type: "donation",
  createdAt: new Date(),
});



    console.log("✅ Donation response created");

    res.status(201).json({
      success: true,
      message: "Response submitted successfully",
      response,
    });

  } catch (error) {
    console.error("Donation response error:", error);
    res.status(500).json({ message: "Server error" });



  }
};




export const getMyCampRegistrations = async (req, res) => {
  try {
    const registrations = await CampRegistration.find({
      user: req.user._id,
      status: { $ne: "donated" },
    })
      .populate(
        "camp",
        "campName city state startDate startTime endDate endTime"
      )
      .sort({ createdAt: -1 });

    res.status(200).json(registrations);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching your registrations",
      error,
    });
  }
};



export const getMyResponses = async (req, res) => {
  try {
    const donorId = req.user.id;

    const responses = await DonationResponse.find({
      donor: donorId,
      status: { $in: ["pending", "accepted"] },
    })
      .populate({
        path: "request",
          select: "bloodGroups hospitalAddress neededBefore requestDate status requestedBy totalPledgedUnits",
        populate: {
          path: "requestedBy",
          select: "fullName  email phone",
        },
      })
      .sort({ createdAt: -1 });

    res.json({ responses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
