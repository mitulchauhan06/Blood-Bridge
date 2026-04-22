import mongoose from "mongoose";

const campSchema = new mongoose.Schema(
  {
    // Who created this camp (organization user)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // BASIC INFO
    campName: { type: String, required: true },
    organizerName: { type: String, required: true },
    campDescription: { type: String, required: true },
    campType: {
      type: String,
      enum: [
        "Blood Donation",
        "Platelet Donation",
        "Multi-day Mega Camp",
        "Emergency Camp",
      ],
      default: "Blood Donation",
    },

    // DATE & TIME
    isMultiDay: { type: Boolean, default: false },
    startDate: { type: Date, required: true },
endDate: { type: Date, default: null },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },

    // LOCATION
    venueName: { type: String },
    fullAddress: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },

    geoCoordinates: {
      lat: Number,
      lng: Number,
    },

    // REQUIREMENTS
    expectedDonors: Number,
    bloodGroupsNeeded: [String],
    ageRequirement: String,
    weightRequirement: String,
    documentsRequired: [String],

    // MEDICAL
    doctorsAvailable: String,
    ambulanceAvailable: { type: Boolean, default: false },
    campCapacityPerHour: String,
    refreshmentsProvided: { type: Boolean, default: false },
    medicalVolunteers: String,

    // CONTACT
    coordinatorName: String,
    coordinatorPhone: String,
    coordinatorEmail: String,

    // STATUS
    status: {
      type: String,
      enum: ["Upcoming", "Completed", "Cancelled"],
      default: "Upcoming",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Camps", campSchema);
