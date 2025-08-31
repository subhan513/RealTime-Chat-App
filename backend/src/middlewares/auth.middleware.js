import User from "../models/user.model.js";
import jwt from "jsonwebtoken";

export const ProtectedRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;
    
    if (!token) {
      return res.status(401).json({ message: "Unauthorized Access - No token provided" });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    if (!decoded) {
      return res.status(401).json({ message: "Unauthorized Access - Invalid token" });
    }
    
    const user = await User.findById(decoded.id).select("-password -__v");
    if (!user) {
      return res.status(401).json({ message: "Unauthorized Access - User not found" });
    }
    
    req.user = user;
    next();
    
  } catch (error) {
    console.error("Auth middleware error:", error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: "Unauthorized Access - Invalid token" });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: "Unauthorized Access - Token expired" });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
}