import Camps from "../models/campsModel.js";
import CampRegistration from "../models/CampRegistration.js";

// GET all registrations for org
// GET all registrations for org


export const getCampRegistrations = async (req, res) => {
  try {
    const { campId } = req.params;

    console.log("Registering for camp:", campId);

    // 🔐 Check ownership (VERY IMPORTANT for security)
    const camp = await Camps.findOne({
      
      _id: campId,
      createdBy: req.user._id,
    });

    if (!camp) {
      return res.status(403).json({ message: "Unauthorized access to this camp" });
    }

    const registrations = await CampRegistration.find({
      camp: campId,
    })
      .populate("user", "fullName email phone bloodGroup")
      .populate(
        "camp",
        "campName fullAddress city state startDate endDate startTime endTime"
      )
      .sort({ createdAt: -1 });



      const total = registrations.length;



    const approved = registrations.filter(r => r.status === "approved").length;
    const pending = registrations.filter(r => r.status === "pending").length;
    const rejected = registrations.filter(r => r.status === "rejected").length;
    const donated = registrations.filter(r => r.status === "donated").length;

    res.status(200).json({ 
      success: true, 
      registrations ,
     summary: {
        total,
        approved,
        pending,
        rejected,
        donated
      } });
  } catch (error) {
    res.status(500).json({ message: "Error fetching registrations", error });
  }
};







