
import express from "express";

import {
  changePassword,
  createStaff,
  getAllStaff,
  getCurrentUser,
  getStaffById,
  logout,
  resetStaffPassword,
  signin,
  updateStaffStatus,
  updateUser,
} from "../controllers/auth.contoller.js";

import {
  authorizeRoles,
  verifyToken,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Create staff (Admin only)
router.post(
  "/create-staff",
  verifyToken,
  authorizeRoles("admin"),
  createStaff
);

// Authentication
router.post("/signin", signin);
router.post("/logout", logout);

// Current logged-in user
router.get("/get-currentuser", verifyToken, getCurrentUser);

// Get all staff (Admin only)
router.get(
  "/getallstaff",
  verifyToken,
  authorizeRoles("admin"),
  getAllStaff
);

// Update staff details (Admin only)
router.patch(
  "/:userId/update",
  verifyToken,
  authorizeRoles("admin"),
  updateUser
);

// Get staff by ID (Admin only)
router.get(
  "/staff/:userId",
  verifyToken,
  authorizeRoles("admin"),
  getStaffById
);

// Activate / Deactivate staff (Admin only)
router.patch(
  "/:userId/status",
  verifyToken,
  authorizeRoles("admin"),
  updateStaffStatus
);

// Change own password
router.patch(
  "/change-password",
  verifyToken,
  changePassword
);

// Reset staff password (Admin only)
router.patch(
  "/:userId/reset-password",
  verifyToken,
  authorizeRoles("admin"),
  resetStaffPassword
);


router.get(
  "/getallstaff",
  verifyToken,
  authorizeRoles("admin"),
  getAllStaff
);



export default router;
