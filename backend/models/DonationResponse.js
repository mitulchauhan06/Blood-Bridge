import mongoose from "mongoose";

const donationResponseSchema = new mongoose.Schema(
    {

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    hospital: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  required: true,
},

    request: {
      type: mongoose.Schema.Types.ObjectId,
        ref: "HospitalRequest",
      required: true,
    },

    bloodGroup: {
      type: String,
      required: true,
    },





    units: {
  type: Number,
  required: true,
  min: 1,
  default: 1,
},

    completedAt: Date,

    status: {
      type: String,
      enum: ["accepted", "rejected", "pending" ,"in_progress" , "completed" ],
      default: "pending",
    },

    note: String,
  },
  { timestamps: true }
);

export default mongoose.model("DonationResponse", donationResponseSchema);

        