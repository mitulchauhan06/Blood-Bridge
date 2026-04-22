



import userModel from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import BloodStock from "../models/bloodStockModel.js";




// Auto-create stock for new hospital
const ensureHospitalStock = async (hospitalId) => {
  const existing = await BloodStock.findOne({ hospitalId });
  if (!existing) {
    await BloodStock.create({ hospitalId });
  }
};




//--------------------register-------------------
const registerController = async (req, res) => {
  try {
    const existingUser = await userModel.findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(200).send({
        success: false,
        message: "User already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);
    req.body.password = hashedPassword;

    const user = new userModel(req.body);
    await user.save();

     if (user.role === "hospital") {
      await ensureHospitalStock(user._id);
    }

    // ⭐ Generate JWT Token here
    const token = jwt.sign(
  {
    userId: user._id,
    role: user.role,  
  },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);


    return res.status(201).send({
      success: true,
      message: "User registered successfully",
      token,        // ⭐ ADD THIS
      user,         // return user
      role: user.role,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Error in register API",
      error,
    });
  }
};



// ------------------- LOGIN -------------------
const loginController = async (req, res) => {
  try {
    const user = await userModel.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).send({
        success: false,
        message: "Invalid credentials",
      });
    }

  
    

    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) {
      return res.status(400).send({
        success: false,
        message: "Invalid credentials",
      });
    }

     if (user.role === "hospital") {
      await ensureHospitalStock(user._id);
    }



    const token = jwt.sign(
  {
    userId: user._id,
    role: user.role,   // ⭐ ADD THIS
  },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

  

    return res.status(200).send({
      success: true,
      message: "Login successful",
      token,
      user,
      role: user.role,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      message: "Error in login API",
      error,
    });
  }
};

// ------------------- GET PROFILE -------------------
const getProfileController = async (req, res) => {
  try {
    res.status(200).send({
      success: true,
      user: req.user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Unable to get profile",
      error,
    });
  }
};

// ------------------- UPDATE PROFILE -------------------
const updateProfileController = async (req, res) => {
  try {
    const user = req.user;
    const data = req.body;

    // Common fields
    user.fullName = data.fullName || user.fullName;
    user.phone = data.phone || user.phone;
    user.address = data.address || user.address;

    // Role-specific fields
    switch (user.role) {
      case "donor":
        user.dateOfBirth = data.dateOfBirth || user.dateOfBirth;
        if (data.bloodGroup !== undefined) {
  user.bloodGroup = data.bloodGroup;
}
        user.gender = data.gender || user.gender;
        user.healthInfo = data.healthInfo || user.healthInfo;
        user.lastDonationDate = data.lastDonationDate || user.lastDonationDate;
         if (data.location && data.location.coordinates?.length === 2) {
    user.location = data.location;
  }
        break;

      case "hospital":
        user.hospitalName = data.hospitalName || user.hospitalName;
        user.licenseNumber = data.licenseNumber || user.licenseNumber;
        user.hospitalType = data.hospitalType || user.hospitalType;
        user.emergencyContact = data.emergencyContact || user.emergencyContact;
        user.hospitalAddress = data.hospitalAddress || user.hospitalAddress;
          if (data.location && data.location.coordinates?.length === 2) {
    user.location = data.location;
  }
        break;

      case "organization":
        user.organizationName = data.organizationName || user.organizationName;
        user.registrationID = data.registrationID || user.registrationID;
         user.website = data.website || user.website;
        user.organizationType = data.organizationType || user.organizationType;
        user.contactPersonName = data.contactPersonName || user.contactPersonName;
             if (data.location && data.location.coordinates?.length === 2) {
    user.location = data.location;
  }

        break;

      case "bloodbank":
        user.bloodBankName = data.bloodBankName || user.bloodBankName;
        user.licenseNumber = data.licenseNumber || user.licenseNumber;
        user.location = data.location || user.location;
        user.contactInfo = data.contactInfo || user.contactInfo;
        break;

      case "recipient":
        user.bloodGroup = data.bloodGroup || user.bloodGroup;
        user.hospitalAffiliation = data.hospitalAffiliation || user.hospitalAffiliation;
        user.emergencyContact = data.emergencyContact || user.emergencyContact;
        break;
    }

    await user.save();

    res.status(200).send({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error updating profile",
      error,
    });
  }
};

export {
  registerController,
  loginController,
  getProfileController,
  updateProfileController,
};
