



import Camps from "../models/campsModel.js";
import { createNotification } from "../utils/notificationService.js";

// CREATE CAMP
export const createCamp = async (req, res) => {
  try {
    const userId = req.user._id;

    const newCamp = await Camps.create({
      ...req.body,
      createdBy: userId,
    });

    await createNotification({
      title: "New Camp Created",
      message: `New blood donation camp created: ${newCamp.campName}`,
      createdBy: userId,
      targetRole: "donor",
      relatedCamp: newCamp._id,
    });

    res.status(201).json({
      success: true,
      message: "Camp created successfully",
      camp: newCamp,
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET ALL CAMPS
export const getAllCamps = async (req, res) => {
  try {
    const camps = await Camps.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: camps.length,
      camps,
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// GET ORG'S OWN CAMPS
export const getMyCamps = async (req, res) => {
  try {
    const myCamps = await Camps.find({ createdBy: req.user._id });

    res.status(200).json({
      success: true,
      count: myCamps.length,
      camps: myCamps,
    });

  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// UPDATE CAMP
export const updateCamp = async (req, res) => {
  try {
    const camp = await Camps.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!camp) return res.status(404).json({ message: "Camp not found" });

    await createNotification({
      title: "Camp Updated",
      message: `Camp "${camp.campName}" has been updated`,
      createdBy: req.user._id,
      targetRole: "donor",
      relatedCamp: camp._id,
    });

    res.json({ success: true, camp });

  } catch (err) {
    res.status(500).json({ message: "Update failed", error: err.message });
  }
};

// DELETE CAMP
export const deleteCamp = async (req, res) => {
  try {
    const camp = await Camps.findByIdAndDelete(req.params.id);

    if (!camp) return res.status(404).json({ message: "Camp not found" });

    await createNotification({
      title: "Camp Deleted",
      message: `Camp "${camp.campName}" has been deleted`,
      createdBy: req.user._id,
      targetRole: "donor",
      relatedCamp: camp._id,
    });

    res.json({ success: true, message: "Camp deleted" });

  } catch (err) {
    res.status(500).json({ message: "Delete failed", error: err.message });
  }
};
