
import express from "express";

import {
  createVisit,
  deleteVisit,
  getAllVisits,
  getSingleVisit,
  updateVisit,
} from "../controllers/visit.controller.js";

import {
  verifyToken,
  checkPasswordChange,
  authorizeRoles,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Create Visit - Admin and Doctor
router.post(
  "/create",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  createVisit
);

// Get All Visits - Admin and Doctor
router.get(
  "/get-visits",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  getAllVisits
);

// Get Single Visit - Admin and Doctor
router.get(
  "/:visitId",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  getSingleVisit
);

// Update Visit - Admin and Doctor
router.patch(
  "/:visitId/update",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  updateVisit
);

// Delete Visit - Admin and Doctor
router.delete(
  "/:visitId/delete",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  deleteVisit
);

export default router;
