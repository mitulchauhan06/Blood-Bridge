import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    // Who created the request (Hospital)
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    
    requestType: {
      type: String,
      enum: ["organization", "emergency",],
      default: "organization",
    },

   
    bloodGroups: {
      type: [String], // Example:` ["A+", "O-"]
      required: true,
    },

    
    unitsRequired: {
      type: Map,
      of: Number, 
      required: true,
     
    },

    totalPledgedUnits: {
  type: Number,
  default: 0,
},

  

totalFulfilledUnits: {
  type: Number,
  default: 0,
},



    // Priority (Normal/Urgent)
    priority: {
      type: String,
      enum: ["normal", "urgent"],
      default: "normal",
    },

    // Dates
    requestDate: { type: Date, required: true },
    neededBefore: { type: Date, required: true },

    // Additional notes
    additionalNotes: { type: String },

    // Auto-filled Contact Details (Read-only form)
    contactName: { type: String, required: true },
    contactPhone: { type: String, required: true },
    contactEmail: { type: String, required: true },
    hospitalAddress: { type: String, required: true },

    location: {
  type: {
    type: String,
    enum: ["Point"],
    
  },
  coordinates: {
    type: [Number],
  },
},

    // Optional: If the hospital is requesting from a specific organization
    targetOrgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Status lifecycle
    status: {
      type: String,
      enum: ["open", "closed", "completed", "expired", "fulfilled", "rejected", "cancelled"],
      default: "open",
    },

 


responses: [
  {
    orgId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    pledgeUnits: {
      type: Map,
      of: Number,
      default: {},
    },

    units: { type: Number, default: 0 }, // ← auto-calculated

    pledgeTill: Date,

    status: {
      type: String,
      enum: ["pledged", "approved", "rejected", "fulfilled", "completed" , "cancelled" , "rejected" , "expired" ],
      default: "pledged",
    },

    // ===== Fulfillment =====
    fulfilledUnits: {
      type: Map,
      of: Number,
      default: {},
    },

    fulfilledAt: Date,

    fulfillmentMethod: {
      type: String,
      enum: ["pickup", "delivery"],
      default: "pickup",
    },

    deliveryDate: Date,

    receivedBy: String,

    remarks: String,

    archivedByOrg: {
      type: Boolean,
      default: false,
    },

    createdAt: { type: Date, default: Date.now },
    respondedAt: Date,
  },
],




    // Optional expiry time
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

requestSchema.index({ location: "2dsphere" });

export default mongoose.model("HospitalRequest", requestSchema);
