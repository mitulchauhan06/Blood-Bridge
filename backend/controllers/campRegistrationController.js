import Camps from "../models/campsModel.js";
import CampRegistration from "../models/CampRegistration.js";

// GET all registrations for org
// GET all registrations for org
export const getCampRegistrations = async (req, res) => {
  try {
    const camps = await Camps.find({ createdBy: req.user._id }).select("_id");

    const campIds = camps.map((c) => c._id);

    const registrations = await CampRegistration.find({
      camp: { $in: campIds },
    })
      .populate("user", "fullName email phone bloodGroup")
      .populate(
        "camp",
        "campName fullAddress city state startDate endDate startTime endTime"
      )
      .sort({ createdAt: -1 });

    res.status(200).json(registrations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching registrations", error });
  }
};







