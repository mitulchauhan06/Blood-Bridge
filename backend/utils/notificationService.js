import Notification from "../models/notificationModel.js";

export const createNotification = async ({
  title,
  message,
  createdBy,
  type = "system",
  receiver = null,
  targetRole = null,
  relatedCamp = null,
  relatedRequest = null,
}) => {
  try {
    const notification = await Notification.create({
      title,
      message,
      createdBy,
      type,
      receiver,
      targetRole,
      relatedCamp,
      relatedRequest,
    });

    if (global.io) {
      if (receiver) {
        global.io.to(receiver.toString()).emit("new-notification", notification);
        console.log(`📨 Sent to user: ${receiver}`);
      }

      if (targetRole) {
        global.io.to(targetRole).emit("new-notification", notification);
        console.log(`📢 Sent to role: ${targetRole}`);
      }
    }

    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
};