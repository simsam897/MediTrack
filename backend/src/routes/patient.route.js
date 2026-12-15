import express from "express";
import {
  createPatient,
  deletePatient,
  getAllPatient,
  getPatientByPatientId,
  getPatientProfile,
  updatePatient,
} from "../controllers/patient.controller.js";
const router = express.Router();

router.post("/create", createPatient);
router.get("/get-patients", getAllPatient);
router.get("/:patientId", getPatientByPatientId);
router.get("/:patientId/profile", getPatientProfile);
router.put("/:patientId/update", updatePatient);
router.delete("/:patientId/delete", deletePatient);
export default router;
