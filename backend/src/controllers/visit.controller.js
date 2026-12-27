import mongoose from "mongoose";
import { Visit } from "../models/visit.model.js";

export const createVisit = async (req, res, next) => {
  try {
    const {
      patient,
      visitDate,
      symptoms,
      diagnosis,
      doctorNotes,
      medicines = [],
    } = req.body;

    // 1. Validate required fields
    if (
      !patient ||
      !mongoose.Types.ObjectId.isValid(patient) ||
      !Array.isArray(symptoms) ||
      symptoms.length === 0 ||
      !diagnosis?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid patient, symptoms, and diagnosis are required",
      });
    }

    // 2. Validate medicines
    if (!Array.isArray(medicines)) {
      return res.status(400).json({
        success: false,
        message: "Medicines must be an array",
      });
    }

    for (const medicine of medicines) {
      if (
        !medicine.name?.trim() ||
        !Number.isFinite(medicine.quantity) ||
        medicine.quantity < 1 ||
        !Number.isFinite(medicine.actualPrice) ||
        medicine.actualPrice < 0 ||
        !Number.isFinite(medicine.chargedPrice) ||
        medicine.chargedPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid medicine details",
        });
      }
    }

    // 3. Find patient
    let patientFilter = { _id: patient };

    // Doctor can create visits only for assigned patients
    if (req.user.role === "doctor") {
      patientFilter.assignedDoctor = req.user.userId || req.user._id;
    }

    const existingPatient = await mongoose
      .model("Patient")
      .findOne(patientFilter);

    if (!existingPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found or not assigned to you",
      });
    }

    // 4. Calculate totals
    const totalActualCost = medicines.reduce(
      (total, medicine) => total + medicine.quantity * medicine.actualPrice,
      0,
    );

    const totalCharged = medicines.reduce(
      (total, medicine) => total + medicine.quantity * medicine.chargedPrice,
      0,
    );

    // 5. Get logged-in user's ID
    const userId = req.user.userId || req.user._id;

    // 6. Create visit
    const visit = await Visit.create({
      patient,
      createdBy: userId,
      visitDate,
      symptoms,
      diagnosis: diagnosis.trim(),
      doctorNotes,
      medicines,
      totalActualCost,
      totalCharged,
    });

    return res.status(201).json({
      success: true,
      message: "Visit created successfully",
      data: visit,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllVisits = async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user._id;

    let filter = {};

    // Admin can see all visits
    if (req.user.role === "admin") {
      filter = {};
    }

    // Doctor can see only visits created by them
    else if (req.user.role === "doctor") {
      filter = { createdBy: userId };
    }

    const visits = await Visit.find(filter)
      .populate("patient", "name patientId phone")
      .populate("createdBy", "userName email role")
      .sort({ visitDate: -1 });

    return res.status(200).json({
      success: true,
      count: visits.length,
      visits,
    });
  } catch (error) {
    next(error);
  }
};

export const getSingleVisit = async (req, res, next) => {
  try {
    const { visitId } = req.params;
    const userId = req.user.userId || req.user._id;

    // 1. Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit ID",
      });
    }

    // 2. Build filter
    let filter = { _id: visitId };

    // Doctor can access only their own visits
    if (req.user.role === "doctor") {
      filter.createdBy = userId;
    }

    // 3. Find visit
    const visit = await Visit.findOne(filter)
      .populate("patient", "name patientId phone")
      .populate("createdBy", "userName email role");

    // 4. Check visit
    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Visit fetched successfully",
      data: visit,
    });
  } catch (error) {
    next(error);
  }
};

export const updateVisit = async (req, res, next) => {
  try {
    const { visitId } = req.params;
    const userId = req.user.userId || req.user._id;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit ID",
      });
    }

    // Build ownership filter
    let filter = { _id: visitId };

    if (req.user.role === "doctor") {
      filter.createdBy = userId;
    }

    // Find visit using ownership filter
    const visit = await Visit.findOne(filter);

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    const { patient, visitDate, symptoms, diagnosis, doctorNotes, medicines } =
      req.body;

    // Validate patient if supplied
    if (patient !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(patient)) {
        return res.status(400).json({
          success: false,
          message: "Invalid patient ID",
        });
      }

      const patientFilter = { _id: patient };

      if (req.user.role === "doctor") {
        patientFilter.assignedDoctor = userId;
      }

      const existingPatient = await mongoose
        .model("Patient")
        .findOne(patientFilter);

      if (!existingPatient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found or not assigned to you",
        });
      }

      visit.patient = patient;
    }

    if (visitDate !== undefined) {
      const parsedDate = new Date(visitDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid visit date",
        });
      }

      visit.visitDate = parsedDate;
    }

    if (symptoms !== undefined) {
      if (!Array.isArray(symptoms) || symptoms.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Symptoms must be a non-empty array",
        });
      }

      visit.symptoms = symptoms;
    }

    if (diagnosis !== undefined) {
      if (!diagnosis.trim()) {
        return res.status(400).json({
          success: false,
          message: "Diagnosis is required",
        });
      }

      visit.diagnosis = diagnosis.trim();
    }

    if (doctorNotes !== undefined) {
      visit.doctorNotes = doctorNotes;
    }

    if (medicines !== undefined) {
      if (!Array.isArray(medicines)) {
        return res.status(400).json({
          success: false,
          message: "Medicines must be an array",
        });
      }

      for (const medicine of medicines) {
        if (
          !medicine.name?.trim() ||
          !Number.isFinite(medicine.quantity) ||
          medicine.quantity < 1 ||
          !Number.isFinite(medicine.actualPrice) ||
          medicine.actualPrice < 0 ||
          !Number.isFinite(medicine.chargedPrice) ||
          medicine.chargedPrice < 0
        ) {
          return res.status(400).json({
            success: false,
            message: "Please provide valid medicine details",
          });
        }
      }

      visit.medicines = medicines;

      visit.totalActualCost = medicines.reduce(
        (total, medicine) => total + medicine.quantity * medicine.actualPrice,
        0,
      );

      visit.totalCharged = medicines.reduce(
        (total, medicine) => total + medicine.quantity * medicine.chargedPrice,
        0,
      );
    }

    const updatedVisit = await visit.save();

    return res.status(200).json({
      success: true,
      message: "Visit updated successfully",
      data: updatedVisit,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteVisit = async (req, res, next) => {
  try {
    const { visitId } = req.params;
    const userId = req.user.userId || req.user._id;

    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit ID",
      });
    }

    let filter = { _id: visitId };

    // Doctor can delete only their own visits
    if (req.user.role === "doctor") {
      filter.createdBy = userId;
    }

    const deletedVisit = await Visit.findOneAndDelete(filter);

    if (!deletedVisit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Visit deleted successfully",
      data: deletedVisit,
    });
  } catch (error) {
    next(error);
  }
};
