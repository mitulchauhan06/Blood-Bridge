
import userModel from "../models/userModel.js";
export const getHospitalProfile = async (req, res) => {
  try {
    // Get userId from auth middleware (req.user)
    const hospital = await userModel.findById(req.user.id).select("-password");

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    res.status(200).json({
      success: true,
      data: hospital,
    });
  } catch (error) {
    console.log("Profile Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
