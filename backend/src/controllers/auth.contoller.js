import mongoose from "mongoose";
import Auth from "../models/auth.model.js";
import { encryptData } from "../utils/encryption.js";
import { generateToken } from "../utils/jsonwebtoken.js";

export const createStaff = async (req, res, next) => {
  try {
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
      password,
      role,
    } = req.body;

    // 1. Required field validation
    if (!userName || !email || !phone || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // 2. Validate roles
    const allowedRoles = ["admin", "doctor", "receptionist", "accountant"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role",
      });
    }

    // 3. Check existing email
    const existingUser = await Auth.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // 4. Encrypt sensitive information
    const encryptedAadhaar = aadhaarNumber
      ? encryptData(aadhaarNumber)
      : undefined;

    const encryptedPan = panNumber ? encryptData(panNumber) : undefined;

    // 5. Create staff
    const newStaff = await Auth.create({
      userName,
      email: email.toLowerCase(),
      phone,
      dateOfBirth,
      gender,
      aadhaarNumber: encryptedAadhaar,
      panNumber: encryptedPan,
      address,
      city,
      state,
      pinCode,
      employeeId,
      joiningDate,
      specialization,
      password,
      role,
      mustChangePassword: true,
    });

    // 6. Send response
    return res.status(201).json({
      success: true,
      message: "Staff registered successfully",
      data: {
        _id: newStaff._id,
        userName: newStaff.userName,
        email: newStaff.email,
        phone: newStaff.phone,
        role: newStaff.role,
        employeeId: newStaff.employeeId,
        mustChangePassword: newStaff.mustChangePassword,
      },
    });
  } catch (error) {
    next(error);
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

    // 2. Find the user we want to update
    const user = await Auth.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    // 3. Prevent admin from changing their own role
    if (
      user._id.toString() === req.user._id.toString() &&
      role &&
      role !== user.role
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role",
      });
    }

    // 4. Check whether the new email already exists
    if (email) {
      const existingUser = await Auth.findOne({
        email: email.toLowerCase().trim(),
        _id: { $ne: userId },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already registered",
        });
      }

      user.email = email.toLowerCase().trim();
    }

    // 5. Update normal user fields
    if (userName !== undefined) user.userName = userName;
    if (phone !== undefined) user.phone = phone;
    if (dateOfBirth !== undefined) user.dateOfBirth = dateOfBirth;
    if (gender !== undefined) user.gender = gender;
    if (address !== undefined) user.address = address;
    if (city !== undefined) user.city = city;
    if (state !== undefined) user.state = state;
    if (pinCode !== undefined) user.pinCode = pinCode;
    if (employeeId !== undefined) user.employeeId = employeeId;
    if (joiningDate !== undefined) user.joiningDate = joiningDate;
    if (specialization !== undefined) user.specialization = specialization;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;

    // 6. Encrypt sensitive information before updating
    if (aadhaarNumber !== undefined) {
      user.aadhaarNumber = aadhaarNumber
        ? encryptData(aadhaarNumber)
        : undefined;
    }

    if (panNumber !== undefined) {
      user.panNumber = panNumber ? encryptData(panNumber) : undefined;
    }

    // 7. Allow admin to change another staff member's role
    if (role !== undefined) {
      const allowedRoles = ["admin", "doctor", "receptionist", "accountant"];

      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid staff role",
        });
      }

      user.role = role;
    }

    // 8. Save updated user
    await user.save();

    // 9. Send response
    return res.status(200).json({
      success: true,
      message: "User details updated successfully",
      data: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
        phone: user.phone,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        address: user.address,
        city: user.city,
        state: user.state,
        pinCode: user.pinCode,
        employeeId: user.employeeId,
        joiningDate: user.joiningDate,
        specialization: user.specialization,
        profilePicture: user.profilePicture,
        role: user.role,
      },
    });
  } catch (error) {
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
    const { userId } = req.params;

    // 1. Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    // 2. Find staff
    const staff = await Auth.findById(userId).select(
      "userName email phone dateOfBirth gender profilePicture address city state pinCode employeeId joiningDate specialization role isActive mustChangePassword createdAt",
    );

    // 3. Check staff exists
    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Staff details fetched successfully",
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

    // 2. Check request body
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: "Request body is missing",
      });
    }

    // 3. Get new password from request body
    const { newPassword } = req.body;

    // 4. Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    // 5. Validate new password
    if (typeof newPassword !== "string" || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    // 6. Prevent admin from resetting their own password here
    if (req.user._id.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot reset your own password using this endpoint",
      });
    }

    // 7. Find staff member
    const staff = await Auth.findById(userId);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    // 8. Prevent resetting another admin's password
    if (staff.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot reset another admin's password",
      });
    }

    // 9. Update password and force password change
    staff.password = newPassword;
    staff.mustChangePassword = true;

    await staff.save();

    // 10. Send response
    return res.status(200).json({
      success: true,
      message:
        "Staff password reset successfully. They must change it after login.",
    });
  } catch (error) {
    next(error);
  }
};
