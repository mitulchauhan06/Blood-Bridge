



import Donation from "../models/Donation.js";
import DonationResponse from "../models/DonationResponse.js";

export const getMyDonations = async (req, res) => {
  try {
    const userId = req.user.id;

    /* ---------------- CAMP DONATIONS ---------------- */
    const campDonations = await Donation.find({ user: userId  })
      .populate("camp", "campName fullAddress city state startDate")
      .sort({ donatedAt: -1 });

    const formattedCamp = campDonations.map((d) => ({
      id: d._id,
      type: "camp",
      bloodGroup: d.bloodGroup,
      volumeMl: d.volumeMl,
      donatedAt: d.donatedAt,
      camp: d.camp,
      status: "completed",
    }));

    /* ---------------- EMERGENCY DONATIONS ---------------- */
    const emergencyDonations = await DonationResponse.find({ donor: userId, status: "completed" })
      .populate("request", "requestType bloodGroups hospitalAddress neededBefore status")
      .populate("hospital", "fullName")
      .sort({ createdAt: -1 });

    const formattedEmergency = emergencyDonations.map((d) => ({
      id: d._id,
      type: "emergency",
      bloodGroup: d.bloodGroup,
      status: d.status,
      donatedAt: d.completedAt || d.createdAt,
      hospital: d.hospital,
      request: d.request,
    }));

    /* ---------------- MERGE BOTH ---------------- */
    const allDonations = [...formattedCamp, ...formattedEmergency];

    /* ---------------- SORT BY DATE ---------------- */
    allDonations.sort(
      (a, b) => new Date(b.donatedAt) - new Date(a.donatedAt)
    );

    return res.status(200).json({
      success: true,
      donations: allDonations,
    });

  } catch (error) {
    console.error("Error fetching donations:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error,
    });
  }
};
