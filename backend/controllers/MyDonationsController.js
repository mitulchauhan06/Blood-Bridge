import Donation from "../models/Donation.js";

// GET donations of the logged-in user
export const getMyDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ user: req.user.id })
      .populate("camp", "campName fullAddress city state startDate")
      .sort({ donatedAt: -1 });

    res.status(200).json({ success: true, donations });
  } catch (error) {
    console.error("Error fetching donations:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};
