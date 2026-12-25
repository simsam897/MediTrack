import express from "express";

import {
  changePassword,
  createStaff,
  getActiveDoctors,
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
  checkPasswordChange,
  verifyToken,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Create staff (Admin only)
// Create staff
router.post(
  "/create-staff",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin"),
  createStaff,
);

// Sign in
router.post("/signin", signin);

// Logout
router.post("/logout", logout);

// Current user
router.get("/get-currentuser", verifyToken, getCurrentUser);

// Get all staff

router.get(
  "/getallstaff",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin"),
  getAllStaff,
);

// Update staff
router.patch(
  "/:userId/update",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin"),
  updateUser,
);
router.get("/my-profile", verifyToken, checkPasswordChange, getStaffById);

router.get(
  "/staff/:userId",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin"),
  getStaffById,
);

// Activate / deactivate staff
router.patch(
  "/:userId/status",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin"),
  updateStaffStatus,
);

// Change password (must remain accessible)
router.patch("/change-password", verifyToken, changePassword);

// Reset staff password
router.patch(
  "/:userId/reset-password",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin"),
  resetStaffPassword,
);

router.get(
  "/active-doctors",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "receptionist"),
  getActiveDoctors,
);
export default router;
