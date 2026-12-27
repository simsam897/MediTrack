import mongoose from "mongoose";
import { Patient } from "../models/patient.model.js";
import { Visit } from "../models/visit.model.js";
import Auth from "../models/auth.model.js";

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
      assignedDoctor,
    } = req.body;

    // Step 1: Validate required patient fields
    if (!name || !dateOfBirth || !gender || !phone || !address) {
      return res.status(400).json({
        success: false,
        message: "Name, date of birth, gender, phone, and address are required",
      });
    }

    // Step 2: Validate date of birth
    const dob = new Date(dateOfBirth);

    if (Number.isNaN(dob.getTime()) || dob > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid date of birth",
      });
    }

    // Step 3: Determine assigned doctor
    let doctorId;

    if (req.user.role === "doctor") {
      // Logged-in doctor is automatically assigned
      doctorId = req.user.userId || req.user._id;
    } else {
      // Admin and receptionist must provide a doctor ID
      doctorId = assignedDoctor;
    }

    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid doctor",
      });
    }

    // Step 4: Verify selected doctor exists and is active
    const doctor = await Auth.findOne({
      _id: doctorId,
      role: "doctor",
      isActive: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Selected doctor not found or inactive",
      });
    }

    // Step 5: Generate patient ID
    const patientId = `PT-${Date.now()}`;

    // Step 6: Create patient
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
      assignedDoctor: doctor._id,
    });

    return res.status(201).json({
      success: true,
      message: "Patient created successfully",
      data: patient,
    });
  } catch (error) {
    next(error);
  }
};

export const assignDoctorToPatient = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const { assignedDoctor } = req.body;

    // 1. Validate doctor ID
    if (!assignedDoctor || !mongoose.Types.ObjectId.isValid(assignedDoctor)) {
      return res.status(400).json({
        success: false,
        message: "Valid doctor ID is required",
      });
    }

    // 2. Check whether the doctor exists and is active
    const doctor = await Auth.findOne({
      _id: assignedDoctor,
      role: "doctor",
      isActive: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Active doctor not found",
      });
    }

    // 3. Find patient and assign doctor
    const patient = await Patient.findOneAndUpdate(
      { patientId },
      { $set: { assignedDoctor: doctor._id } },
      { new: true, runValidators: true },
    ).populate("assignedDoctor", "userName email employeeId");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // 4. Send response
    return res.status(200).json({
      success: true,
      message: "Doctor assigned to patient successfully",
      data: patient,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllPatient = async (req, res, next) => {
  try {
    let filter = {};

    // Admin can see all patients
    if (req.user.role === "admin") {
      filter = {};
    }

    // Doctor can see only their assigned patients
    else if (req.user.role === "doctor") {
      filter = {
        assignedDoctor: req.user.userId || req.user._id,
      };
    }

    const patients = await Patient.find(filter)
      .populate("assignedDoctor", "userName email employeeId")
      .sort({ createdAt: -1 });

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

    // Build patient filter
    let filter = { patientId };

    // Restrict doctors to their assigned patients
    if (req.user.role === "doctor") {
      filter.assignedDoctor = req.user.userId || req.user._id;
    }

    const patient = await Patient.findOne(filter).populate(
      "assignedDoctor",
      "userName email employeeId",
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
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
      success: false,
      message: error.message,
    });
  }
};

export const getPatientProfile = async (req, res, next) => {
  try {
    const { patientId } = req.params;
    const userId = req.user.userId || req.user._id;

    // 1. Build patient filter
    let filter = { patientId };

    // 2. Doctors can access only their assigned patients
    if (req.user.role === "doctor") {
      filter.assignedDoctor = userId;
    }

    // 3. Find patient
    const patient = await Patient.findOne(filter).populate(
      "assignedDoctor",
      "userName email employeeId",
    );

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // 4. Build visit filter
    let visitFilter = {
      patient: patient._id,
    };

    // 5. Doctors can see only visits they created
    if (req.user.role === "doctor") {
      visitFilter.createdBy = userId;
    }

    // 6. Fetch visits
    const visits = await Visit.find(visitFilter)
      .populate("createdBy", "userName email")
      .sort({ visitDate: -1 });

    // 7. Return patient profile and visits
    return res.status(200).json({
      success: true,
      message: "Patient profile fetched successfully",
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
    // 1. Get patient ID from URL
    const { patientId } = req.params;

    // 2. Get logged-in user's information
    const userId = req.user.userId || req.user._id;
    const role = req.user.role;

    // 3. Only allow these fields to be updated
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

    // 4. Prepare update object
    const updateFields = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateFields[field] = req.body[field];
      }
    });

    // 5. Check whether at least one field was provided
    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }

    // 6. Validate date of birth if provided
    if (updateFields.dateOfBirth !== undefined) {
      const dob = new Date(updateFields.dateOfBirth);

      if (Number.isNaN(dob.getTime()) || dob > new Date()) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid date of birth",
        });
      }

      updateFields.dateOfBirth = dob;
    }

    // 7. Create patient search filter
    let filter = { patientId };

    // Doctor can update only their assigned patients
    if (role === "doctor") {
      filter.assignedDoctor = userId;
    }

    // 8. Find and update patient
    const updatedPatient = await Patient.findOneAndUpdate(
      filter,
      { $set: updateFields },
      {
        new: true,
        runValidators: true,
      },
    ).populate("assignedDoctor", "userName email employeeId");

    // 9. Check whether patient exists and is accessible
    if (!updatedPatient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    // 10. Send success response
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
