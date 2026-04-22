



import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    // type of notification
    type: {
      type: String,
      enum: ["camp", "request", "system" , "request-response", "emergency" , "organization" , "donation", "donation_update"],
      default: "system",
    },

    // For single-user notification
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // For role-based notification (donor / organization / admin / all)
    targetRole: {
      type: String,
      default: null, 
    },

    // Read/unread status
    isRead: {
      type: Boolean,
      default: false,
    },

    // Linked data
    relatedCamp: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Camps",
      default: null,
    },

    relatedRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Request",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
