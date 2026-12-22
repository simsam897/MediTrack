import Auth from "../models/auth.model.js";
import { verifyToken as verifyJwt } from "../utils/jsonwebtoken.js";

// Authentication middleware
export const verifyToken = async (req, res, next) => {
  try {
    // 1. Get JWT from browser cookie
    const token = req.cookies?.access_token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
    }

    // 2. Verify JWT
    let decoded;

    try {
      decoded = verifyJwt(token);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please login again.",
      });
    }

    // 3. Find user in database
    const user = await Auth.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found. Please login again.",
      });
    }

    // 4. Check whether account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    // 5. Attach database user to request
    req.user = user;

    // 6. Continue to next middleware/controller
    next();
  } catch (error) {
    next(error);
  }
};

// Authorization middleware
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action.",
      });
    }

    next();
  };
};



export const checkPasswordChange = (req, res, next) => {
  try {
    // Check whether the user must change their password
    if (req.user.mustChangePassword) {
      return res.status(403).json({
        success: false,
        code: "PASSWORD_CHANGE_REQUIRED",
        message: "Please change your password before accessing the application.",
      });
    }

    // Password change is not required
    next();
  } catch (error) {
    next(error);
  }
};