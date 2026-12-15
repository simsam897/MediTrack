import { Patient } from "../models/patient.model.js";
import { Visit } from "../models/visit.model.js";

export const createPatient = async (req, res, next) => {
  try {
    const {
      name,
      dateOfBirth,
      gender,
      phone,
      email,
      address,
      bloodGroup,
      emergencyContactName,
      emergencyContactPhone,
    } = req.body;

    if (!name || !dateOfBirth || !gender || !phone || !address) {
      return res.status(400).json({
        success: false,
        message:
          "Name, date of birth, gender, phone, and address are requireds",
      });
    }

    const dob = new Date(dateOfBirth);

    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid date of birth",
      });
    }

    const patientId = `PT-${Date.now()}`;

    const patient = await Patient.create({
      patientId,
      name,
      dateOfBirth: dob,
      gender,
      phone,
      email,
      address,
      bloodGroup,
      emergencyContactName,
      emergencyContactPhone,
    });

    return res.status(201).json({
      success: true,
      message: "patient created successfully",
      data: patient,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//get all patients
export const getAllPatient = async (req, res, next) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: {
        count: patients.length,
        patients,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPatientByPatientId = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    const patient = await Patient.findOne({ patientId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "patient id not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Patient fetched successfully",
      data: {
        patient,
        name: patient.name,
        phone: patient.phone,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

export const getPatientProfile = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const patient = await Patient.findOne({ patientId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "patient not found",
      });
    }

    const visits = await Visit.find({ patient: patient._id }).sort({
      visitDate: -1,
    });

    return res.status(200).json({
      success: true,
      message: "Pateint Profile fetched  succesfully ",
      data: {
        patient,
        visits,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updatePatient = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    // Only allow these fields to be updated
    const allowedFields = [
      "name",
      "dateOfBirth",
      "gender",
      "phone",
      "email",
      "address",
      "bloodGroup",
      "emergencyContactName",
      "emergencyContactPhone",
    ];

    const updateFields = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }

    const updatedPatient = await Patient.findOneAndUpdate(
      { patientId },
      { $set: updateFields },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      data: updatedPatient,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deletePatient = async (req, res, next) => {
  try {
    const { patientId } = req.params;

    // Check whether patient exists
    const patient = await Patient.findOne({ patientId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // Check whether patient has existing visits
    const existingVisits = await Visit.exists({
      patient: patient._id,
    });

    if (existingVisits) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete patient because visit records exist. Archive this patient instead.",
      });
    }

    await Patient.findByIdAndDelete(patient._id);

    return res.status(200).json({
      success: true,
      message: "Patient deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
