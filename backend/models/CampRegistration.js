import mongoose from "mongoose";

const campRegistrationSchema = new mongoose.Schema({
  

  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  camp: { type: mongoose.Schema.Types.ObjectId, ref: "Camps", required: true },
  status: { 
  type: String, 
  enum: ["pending", "approved", "rejected", "donated"], 
  default: "pending" 
},

  createdAt: { type: Date, default: Date.now },
});

campRegistrationSchema.index({ user: 1, camp: 1 }, { unique: true }); // prevents duplicate registrations


export default mongoose.model("CampRegistration", campRegistrationSchema);
