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

    if (!patient || !Array.isArray(symptoms) || !diagnosis) {
      return res.status(400).json({
        success: false,
        message: "Patient, symptoms, and diagnosis are required",
      });
    }

    if (!Array.isArray(medicines)) {
      return res.status(400).json({
        success: false,
        message: "Medicines must be an array",
      });
    }

    for (const medicine of medicines) {
      if (
        !medicine.name ||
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

    const totalActualCost = medicines.reduce(
      (total, medicine) => total + medicine.quantity * medicine.actualPrice,
      0,
    );

    const totalCharged = medicines.reduce(
      (total, medicine) => total + medicine.quantity * medicine.chargedPrice,
      0,
    );

    const visit = await Visit.create({
      patient,
      visitDate,
      symptoms,
      diagnosis,
      doctorNotes,
      medicines,
      totalActualCost,
      totalCharged,
    });

    return res.status(201).json({
      success: true,
      message: "visit created successfully",
      data: visit,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllVisits = async (req, res) => {
  try {
    const visits = await Visit.find()
      .populate("patient", "name patientId phone")
      .sort({ visitDate: -1 });

    return res.status(200).json({
      success: true,
      count: visits.length,
      visits,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getSingleVisit = async (req, res, next) => {
  try {
    const { visitId } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(visitId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit ID",
      });
    }

    // Fetch visit and populate patient details
    const visit = await Visit.findById(visitId).populate(
      "patient",
      "name patientId phone",
    );

    // Check whether visit exists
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
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateVisit = async (req, res, next) => {
  try {
    const { visitId } = req.params;

    const { patient, visitDate, symptoms, diagnosis, doctorNotes, medicines } =
      req.body;

    const visit = await Visit.findById(visitId);

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    if (!Array.isArray(medicines)) {
      return res.status(400).json({
        success: false,
        message: "Medicines must be an array",
      });
    }

    for (const medicine of medicines) {
      if (
        !medicine.name ||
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

    const totalActualCost = medicines.reduce(
      (total, medicine) => total + medicine.quantity * medicine.actualPrice,
      0,
    );

    const totalCharged = medicines.reduce(
      (total, medicine) => total + medicine.quantity * medicine.chargedPrice,
      0,
    );
    const updatedVisit = await Visit.findByIdAndUpdate(
      visitId,
      {
        patient,
        visitDate,
        symptoms,
        diagnosis,
        doctorNotes,
        medicines,
        totalActualCost,
        totalCharged,
      },
      { new: true, runValidators: true },
    );

    return res.status(200).json({
      success: true,
      message: "visit updated successfully",
      data: updatedVisit,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteVisit = async (req, res, next) => {
  try {
    const { visitId } = req.params;

    const deleteVisit = await Visit.findByIdAndDelete(visitId);

    if (!deleteVisit) {
      return res.status(404).json({
        success: false,
        message: "visit not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "visit deleted successfully",
      data: deleteVisit,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
