import mongoose from "mongoose";

const organizationResponseSchema = new mongoose.Schema(
  {
    // Organization who responded
    orgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Linked hospital request
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HospitalRequest",
      required: true,
    },

    // Blood group wise pledged units
    pledgeUnits: {
      type: Map,
      of: Number,
      default: {},
    },

    // Total pledged units
    units: {
      type: Number,
      default: 0,
    },

    // Till when pledge is valid
    pledgeTill: {
      type: Date,
    },

    // Response status
    status: {
      type: String,
      enum: ["pledged", "approved", "rejected", "fulfilled" , "completed"],
      default: "pledged",
    },

    // ===== Fulfillment =====

    fulfilledUnits: {
      type: Map,
      of: Number,
      default: {},
    },

    fulfilledAt: {
      type: Date,
    },

    fulfillmentMethod: {
      type: String,
      enum: ["pickup", "delivery"],
      default: "pickup",
    },

    deliveryDate: {
      type: Date,
    },

    receivedBy: {
      type: String,
    },

    remarks: {
      type: String,
    },

    archivedByOrg: {
      type: Boolean,
      default: false,
    },

    respondedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate org response per request
organizationResponseSchema.index(
  { orgId: 1, requestId: 1 },
  { unique: true }
);

export default mongoose.model(
  "OrganizationResponse",
  organizationResponseSchema
);