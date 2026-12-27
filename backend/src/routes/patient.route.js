import express from "express";

import {
  assignDoctorToPatient,
  createPatient,
  deletePatient,
  getAllPatient,
  getPatientByPatientId,
  getPatientProfile,
  updatePatient,
} from "../controllers/patient.controller.js";

import {
  verifyToken,
  checkPasswordChange,
  authorizeRoles,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// Create Patient - Admin, Doctor, Receptionist
router.post(
  "/create",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor", "receptionist"),
  createPatient,
);

// Get All Patients - Admin and Doctor
router.get(
  "/get-patients",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  getAllPatient,
);

// Get Patient by Patient ID - Admin and Doctor
router.get(
  "/:patientId",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  getPatientByPatientId,
);

// Get Patient Profile - Admin and Doctor
router.get(
  "/:patientId/profile",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor"),
  getPatientProfile,
);

// Update Patient - Admin, Doctor, Receptionist
router.put(
  "/:patientId/update",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin", "doctor", "receptionist"),
  updatePatient,
);

// Delete Patient - Admin only
router.delete(
  "/:patientId/delete",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin"),
  deletePatient,
);
router.patch(
  "/:patientId/assign-doctor",
  verifyToken,
  checkPasswordChange,
  authorizeRoles("admin"),
  assignDoctorToPatient,
);
export default router;
