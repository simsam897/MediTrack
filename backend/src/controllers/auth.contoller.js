import mongoose from "mongoose";
import Auth from "../models/auth.model.js";
import { encryptData } from "../utils/encryption.js";
import { generateToken } from "../utils/jsonwebtoken.js";

export const createStaff = async (req, res) => {
  try {
    const {
      userName,
      email,
      phone,
      password,
      role,
      dateOfBirth,
      gender,
      aadhaarNumber,
      panNumber,
      address,
      city,
      state,
      pinCode,
      employeeId,
      joiningDate,
      specialization,
    } = req.body;

    // 1. Check all required fields
    const requiredFields = {
      userName,
      email,
      phone,
      password,
      role,
      dateOfBirth,
      gender,
      aadhaarNumber,
      panNumber,
      address,
      city,
      state,
      pinCode,
      employeeId,
      joiningDate,
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => {
        return (
          value === undefined ||
          value === null ||
          (typeof value === "string" && !value.trim())
        );
      })
      .map(([key]) => key);

    // Specialization is required only for doctors
    if (role === "doctor" && !specialization?.trim()) {
      missingFields.push("specialization");
    }

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
        missingFields,
      });
    }

    // 2. Validate role
    const allowedRoles = ["admin", "doctor", "receptionist", "accountant"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role",
      });
    }

    // 3. Validate email
    const normalizedEmail = email.trim().toLowerCase();

    const emailExists = await Auth.findOne({
      email: normalizedEmail,
    });

    if (emailExists) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    // 4. Validate phone number
    if (!/^\d{10}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits",
      });
    }

    // 5. Validate Aadhaar number
    if (!/^\d{12}$/.test(aadhaarNumber.trim())) {
      return res.status(400).json({
        success: false,
        message: "Aadhaar number must contain exactly 12 digits",
      });
    }

    // 6. Validate PAN number
    const normalizedPAN = panNumber.trim().toUpperCase();

    if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(normalizedPAN)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid PAN number",
      });
    }

    // 7. Validate PIN code
    if (!/^\d{6}$/.test(pinCode.trim())) {
      return res.status(400).json({
        success: false,
        message: "PIN code must contain exactly 6 digits",
      });
    }

    // 8. Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    // 9. Validate dates
    const dob = new Date(dateOfBirth);
    const joining = new Date(joiningDate);

    if (Number.isNaN(dob.getTime()) || Number.isNaN(joining.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid date of birth and joining date",
      });
    }

    if (dob >= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Date of birth must be in the past",
      });
    }

    // 10. Check duplicate employee ID
    const employeeExists = await Auth.findOne({
      employeeId: employeeId.trim(),
    });

    if (employeeExists) {
      return res.status(409).json({
        success: false,
        message: "Employee ID already exists",
      });
    }

    // 11. Encrypt Aadhaar and PAN
    const encryptedAadhaar = encryptData(aadhaarNumber.trim());
    const encryptedPAN = encryptData(normalizedPAN);

    // 12. Create staff
    const newStaff = await Auth.create({
      userName: userName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
      role,
      dateOfBirth: dob,
      gender,
      aadhaarNumber: encryptedAadhaar,
      panNumber: encryptedPAN,
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      pinCode: pinCode.trim(),
      employeeId: employeeId.trim(),
      joiningDate: joining,
      specialization: role === "doctor" ? specialization.trim() : "",
      mustChangePassword: true,
      isActive: true,
    });

    // 13. Return safe response
    const staffResponse = newStaff.toObject();

    delete staffResponse.password;
    delete staffResponse.aadhaarNumber;
    delete staffResponse.panNumber;

    return res.status(201).json({
      success: true,
      message: "Staff account created successfully",
      staff: staffResponse,
    });
  } catch (error) {
    console.error("Create staff error:", error);

    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or Employee ID already exists",
      });
    }

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Staff validation failed",
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error while creating staff",
    });
  }
};

export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 2. Find user and explicitly include password
    const user = await Auth.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 3. Check whether account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated",
      });
    }

    // 4. Compare entered password with hashed password
    const isPasswordValid = await user.comparedPassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 5. Generate JWT (correct argument order)
    const token = generateToken(user._id, user.email, user.userName, user.role);

    // 6. Store JWT in HTTP-only cookie
    res.cookie("access_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    // 7. Send response
    return res.status(200).json({
      success: true,
      message: "Signin successful",
      data: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profilePicture: user.profilePicture,
        mustChangePassword: user.mustChangePassword,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const {
      userName,
      email,
      phone,
      dateOfBirth,
      gender,
      aadhaarNumber,
      panNumber,
      address,
      city,
      state,
      pinCode,
      employeeId,
      joiningDate,
      specialization,
      profilePicture,
      role,
    } = req.body;

    // 1. Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    // 2. Find staff member
    const user = await Auth.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    // 3. Prevent editing admin accounts
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be edited through staff management",
      });
    }

    // 4. Validate role
    const allowedRoles = ["doctor", "receptionist", "accountant"];

    if (role !== undefined && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role",
      });
    }

    const updatedRole = role ?? user.role;

    // 5. Validate required text fields when supplied
    const textFields = {
      userName,
      address,
      city,
      state,
      employeeId,
    };

    for (const [field, value] of Object.entries(textFields)) {
      if (value !== undefined && (typeof value !== "string" || !value.trim())) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be empty`,
        });
      }
    }

    // 6. Validate email and check duplicates
    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingEmail = await Auth.findOne({
        email: normalizedEmail,
        _id: { $ne: userId },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already registered",
        });
      }

      user.email = normalizedEmail;
    }

    // 7. Validate phone and check duplicates
    if (phone !== undefined) {
      if (typeof phone !== "string" || !/^\d{10}$/.test(phone.trim())) {
        return res.status(400).json({
          success: false,
          message: "Phone number must contain exactly 10 digits",
        });
      }

      const existingPhone = await Auth.findOne({
        phone: phone.trim(),
        _id: { $ne: userId },
      });

      if (existingPhone) {
        return res.status(409).json({
          success: false,
          message: "Phone number already registered",
        });
      }

      user.phone = phone.trim();
    }

    // 8. Validate date of birth
    if (dateOfBirth !== undefined) {
      const dob = new Date(dateOfBirth);

      if (Number.isNaN(dob.getTime()) || dob >= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid past date of birth",
        });
      }

      user.dateOfBirth = dob;
    }

    // 9. Validate gender
    if (gender !== undefined) {
      const allowedGenders = ["Male", "Female", "Other"];

      if (!allowedGenders.includes(gender)) {
        return res.status(400).json({
          success: false,
          message: "Invalid gender",
        });
      }

      user.gender = gender;
    }

    // 10. Validate Aadhaar and encrypt it
    if (aadhaarNumber !== undefined) {
      if (
        typeof aadhaarNumber !== "string" ||
        !/^\d{12}$/.test(aadhaarNumber.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Aadhaar number must contain exactly 12 digits",
        });
      }

      user.aadhaarNumber = encryptData(aadhaarNumber.trim());
    }

    // 11. Validate PAN and encrypt it
    if (panNumber !== undefined) {
      const normalizedPAN =
        typeof panNumber === "string" ? panNumber.trim().toUpperCase() : "";

      if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(normalizedPAN)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid PAN number",
        });
      }

      user.panNumber = encryptData(normalizedPAN);
    }

    // 12. Validate PIN code
    if (pinCode !== undefined) {
      if (typeof pinCode !== "string" || !/^\d{6}$/.test(pinCode.trim())) {
        return res.status(400).json({
          success: false,
          message: "PIN code must contain exactly 6 digits",
        });
      }

      user.pinCode = pinCode.trim();
    }

    // 13. Check duplicate employee ID
    if (employeeId !== undefined) {
      const normalizedEmployeeId = employeeId.trim();

      const existingEmployee = await Auth.findOne({
        employeeId: normalizedEmployeeId,
        _id: { $ne: userId },
      });

      if (existingEmployee) {
        return res.status(409).json({
          success: false,
          message: "Employee ID already exists",
        });
      }

      user.employeeId = normalizedEmployeeId;
    }

    // 14. Validate joining date
    if (joiningDate !== undefined) {
      const joining = new Date(joiningDate);

      if (Number.isNaN(joining.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid joining date",
        });
      }

      user.joiningDate = joining;
    }

    // 15. Update normal fields
    if (userName !== undefined) user.userName = userName.trim();
    if (address !== undefined) user.address = address.trim();
    if (city !== undefined) user.city = city.trim();
    if (state !== undefined) user.state = state.trim();

    if (profilePicture !== undefined) {
      user.profilePicture = profilePicture;
    }

    // 16. Validate specialization based on updated role
    if (updatedRole === "doctor") {
      const doctorSpecialization =
        specialization !== undefined
          ? specialization.trim()
          : user.specialization?.trim();

      if (!doctorSpecialization) {
        return res.status(400).json({
          success: false,
          message: "Specialization is required for doctors",
        });
      }

      user.specialization = doctorSpecialization;
    } else {
      user.specialization = "";
    }

    // 17. Update role
    user.role = updatedRole;

    // 18. Save updated staff
    await user.save();

    // 19. Return safe response
    return res.status(200).json({
      success: true,
      message: "Staff details updated successfully",
      data: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
        phone: user.phone,
        dateOfBirth: user.dateOfBirth,
        gender: user.gender,
        address: user.address,
        city: user.city,
        state: user.state,
        pinCode: user.pinCode,
        employeeId: user.employeeId,
        joiningDate: user.joiningDate,
        specialization: user.specialization,
        profilePicture: user.profilePicture,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email, phone or employee ID already exists",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Staff validation failed",
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }

    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Current user fetched successfully",
      data: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllStaff = async (req, res, next) => {
  try {
    // 1. Get query parameters
    const { search, role, isActive, page = 1, limit = 10 } = req.query;

    // 2. Convert pagination values into numbers
    const currentPage = Number(page);
    const pageLimit = Number(limit);

    // 3. Validate pagination
    if (
      !Number.isInteger(currentPage) ||
      !Number.isInteger(pageLimit) ||
      currentPage < 1 ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit value",
      });
    }

    // 4. Create base query (exclude admins)
    const query = {
      role: { $ne: "admin" },
    };

    // 5. Search by username, email or employee ID
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");

      query.$or = [
        { userName: searchRegex },
        { email: searchRegex },
        { employeeId: searchRegex },
      ];
    }

    // 6. Filter by role
    if (role) {
      const allowedRoles = ["doctor", "receptionist", "accountant"];

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff role",
        });
      }

      query.role = role;
    }

    // 7. Filter by account status
    if (isActive !== undefined) {
      if (isActive !== "true" && isActive !== "false") {
        return res.status(400).json({
          success: false,
          message: "Invalid account status",
        });
      }

      query.isActive = isActive === "true";
    }

    // 8. Calculate skip value
    const skip = (currentPage - 1) * pageLimit;

    // 9. Fetch staff and total matching count
    const [staff, totalStaff] = await Promise.all([
      Auth.find(query)
        .select(
          "userName email phone dateOfBirth gender profilePicture address city state pinCode employeeId joiningDate specialization role isActive mustChangePassword createdAt",
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit),

      Auth.countDocuments(query),
    ]);

    // 10. Calculate total pages
    const totalPages = Math.ceil(totalStaff / pageLimit);

    // 11. Send response
    return res.status(200).json({
      success: true,
      message: "Staff members fetched successfully",
      pagination: {
        totalStaff,
        currentPage,
        totalPages,
        pageLimit,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
      },
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    res.clearCookie("access_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // 1. Check required fields
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide all password fields",
      });
    }

    // 2. Check whether new password and confirm password match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match",
      });
    }

    // 3. Check minimum password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    // 4. Find logged-in user and explicitly fetch password
    const user = await Auth.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 5. Verify current password
    const isPasswordValid = await user.comparedPassword(currentPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // 6. Prevent using the same password again
    const isSamePassword = await user.comparedPassword(newPassword);

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    // 7. Update password
    user.password = newPassword;

    // 8. User has completed the required password change
    user.mustChangePassword = false;

    // 9. Save user (pre-save hook automatically hashes password)
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getStaffById = async (req, res, next) => {
  try {
    // 1. Get logged-in user's information
    const requesterId = (req.user?._id || req.user?.userId)?.toString();

    const requesterRole = req.user?.role;

    if (!requesterId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // 2. Determine which profile is requested
    // /my-profile uses the logged-in user's ID
    const userId = req.params.userId || requesterId;

    // 3. Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    // 4. Check profile permissions
    const isOwnProfile = requesterId === userId;

    const canViewAllProfiles = ["admin"].includes(requesterRole);

    if (!canViewAllProfiles && !isOwnProfile) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this staff profile",
      });
    }

    // 5. Find staff and select only safe fields
    const staff = await Auth.findById(userId).select(
      "userName email phone dateOfBirth gender profilePicture address city state pinCode employeeId joiningDate specialization role isActive createdAt",
    );

    // 6. Check staff exists
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    // 7. Return profile
    return res.status(200).json({
      success: true,
      message: "Staff profile fetched successfully",
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

export const updateStaffStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    // 1. Validate staff ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    // 2. Validate isActive
    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid account status",
      });
    }

    // 3. Prevent admin from deactivating their own account
    if (req.user._id.toString() === userId && isActive === false) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account",
      });
    }

    // 4. Find staff member
    const staff = await Auth.findById(userId);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    // 5. Prevent changing another admin's account
    if (staff.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot change another admin's account status",
      });
    }

    // 6. Update account status
    staff.isActive = isActive;

    await staff.save();

    // 7. Send response
    return res.status(200).json({
      success: true,
      message: isActive
        ? "Staff account activated successfully"
        : "Staff account deactivated successfully",
      data: {
        _id: staff._id,
        userName: staff.userName,
        email: staff.email,
        role: staff.role,
        isActive: staff.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const resetStaffPassword = async (req, res, next) => {
  try {
    // 1. Get staff ID from URL
    const { userId } = req.params;

    // 2. Get new password from request body
    const { newPassword } = req.body || {};

    // 3. Validate staff ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    // 4. Validate new password
    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // 5. Prevent admin from resetting their own password here
    if (req.user._id.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot reset your own password using this endpoint",
      });
    }

    // 6. Find staff member
    const staff = await Auth.findById(userId);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    // 7. Prevent resetting another admin's password
    if (staff.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot reset another admin's password",
      });
    }

    // 8. Assign the new password
    staff.password = newPassword;

    // 9. Force staff member to change password after login
    staff.mustChangePassword = true;

    // 10. Save only after validating modified fields
    await staff.save({ validateModifiedOnly: true });

    return res.status(200).json({
      success: true,
      message:
        "Staff password reset successfully. They must change it after their next login.",
    });
  } catch (error) {
    next(error);
  }
};

export const getActiveDoctors = async (req, res, next) => {
  try {
    // Find only active doctors
    const doctors = await Auth.find({
      role: "doctor",
      isActive: true,
    })
      .select("userName email employeeId specialization")
      .sort({ userName: 1 });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};
