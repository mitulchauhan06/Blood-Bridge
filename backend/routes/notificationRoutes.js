
import express from "express";
import Notification from "../models/notificationModel.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const notifications = await Notification.find({
      $or: [
        { receiver: userId },         // personal
        { targetRole: userRole },     // role-based
        { targetRole: "all" }         // global
      ]
    })
      .sort({ createdAt: -1 })
      .limit(30);

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
});

export default router;

