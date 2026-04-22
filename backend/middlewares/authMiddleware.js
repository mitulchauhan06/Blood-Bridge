import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// Main auth middleware
const authMiddleware = async (req, res, next) => {
  try {
    // 1. Get token from headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "No token provided or token format incorrect",
      });
    }

    const token = authHeader.split(" ")[1];

    // 2. Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ success: false, message: "Token invalid or expired" });
    }

    // 3. Find user in DB
    const user = await User.findById(decoded.userId || decoded._id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 4. Attach user to request
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    return res.status(401).json({
      success: false,
      message: "Not authorized, token failed",
      error: error.message,
    });
  }
};

// ----------------------
// Role-based middlewares
// ----------------------

// Hospital-only access
export const isHospital = (req, res, next) => {
  if (req.user?.role?.toLowerCase() === "hospital") {
    next();
  } else {
    return res.status(403).json({ message: "Access denied. Hospital only." });
  }
};

// Organization-only access
export const isOrganization = (req, res, next) => {
  if (req.user?.role?.toLowerCase() === "organization") {
    next();
  } else {
    return res.status(403).json({ message: "Access denied. Organization only." });
  }
};

export default authMiddleware;
