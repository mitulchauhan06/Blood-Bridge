import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: ["donor", "hospital", "organization", "bloodbank", "recipient", "admin"],
    },

    fullName: {
      type: String,
      required: [true, "Full name is required"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^\d{10,15}$/, "Please enter a valid phone number"],
    },

    address: {
      type: String,
      required: [true, "Address is required"],
    },


    location: {
  type: {
    type: String,
    enum: ["Point"],
   
  },
  coordinates: {
    type: [Number], 
  },
},

    website: { type: String },

    dateOfBirth: { type: Date },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
    },
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    lastDonationDate: { type: Date },
    healthInfo: { type: String },

    hospitalName: { type: String },
    licenseNumber: { type: String },
   hospitalType: { type: String, enum: ["Private", "Public", "Government", "Trust"] },

    emergencyContact: { type: String },
    hospitalAddress: { type: String },
    hasBloodBank: { type: Boolean, default: false },
// and keep bloodBankName (string) if you want name


    organizationName: { type: String },
    registrationID: { type: String },
    organizationType: { type: String, enum: ["NGO", "Charity", "Other"] },
    contactPersonName: { type: String },

    bloodBankName: { type: String },
    
    contactInfo: { type: String },

    savedCamps: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Camps"
  }
],


    hospitalAffiliation: { type: String },
  },
  { timestamps: true }
);

userSchema.index({ location: "2dsphere" });

const User = mongoose.model("User", userSchema);

export default User;

