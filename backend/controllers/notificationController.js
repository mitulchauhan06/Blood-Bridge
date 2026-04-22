import Notification from "../models/notificationModel.js";

export const createNotification = async (data) => {
  try {
    const notification = await Notification.create(data);

    // 🔥 If using socket.io, emit event
    if (global.io) {
      global.io.emit("new-notification", notification);
    }

    
    return notification;
  } catch (error) {
    console.log("Error creating notification:", error);
  }
};


export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      $or: [
        { receiver: req.user._id },      // ✅ personal
        { targetRole: req.user.role }    // ✅ role-based
      ]
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      notifications,
    });
  } catch (error) {
    console.log("Error fetching notifications:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching notifications",
    });
  }
};
