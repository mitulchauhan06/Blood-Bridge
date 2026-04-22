import mongoose from "mongoose";

const donationSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },

    camp: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Camps",
      required: true 
    },

    registration: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CampRegistration",
      required: true
    },

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

   


    bloodGroup: { type: String, required: true },

    hemoglobin: { type: Number, required: true },

    notes: { type: String },

    volumeMl: { type: Number, required: true }, // ⭐ml-based volume


    donatedAt: { type: Date, default: Date.now },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("Donation", donationSchema);
