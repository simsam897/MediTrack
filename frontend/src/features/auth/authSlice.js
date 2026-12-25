import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../apiClient/API";
// 1. Signin User
export const signinUser = createAsyncThunk(
  "auth/signinUser",
  async (userData, thunkAPI) => {
    try {
      const response = await API.post("/auth/signin", userData);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Signin failed",
      );
    }
  },
);

// 2. Get Current User
export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, thunkAPI) => {
    try {
      const response = await API.get("/auth/get-currentuser");

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to get current user",
      );
    }
  },
);

// 3. Change Password
export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async (passwordData, thunkAPI) => {
    try {
      const response = await API.patch("/auth/change-password", passwordData);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to change password",
      );
    }
  },
);

// 4. Logout User
export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, thunkAPI) => {
    try {
      const response = await API.post("/auth/logout");

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Logout failed",
      );
    }
  },
);

export const createStaff = createAsyncThunk(
  "auth/createStaff",
  async (staffData, thunkAPI) => {
    try {
      const response = await API.post("/auth/create-staff", staffData);

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to create staff",
      );
    }
  },
);

export const getAllStaff = createAsyncThunk(
  "auth/getAllStaff",
  async (filters = {}, thunkAPI) => {
    try {
      const response = await API.get("/auth/getallstaff", {
        params: filters,
      });

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch staff members",
      );
    }
  },
);

export const updateStaffStatus = createAsyncThunk(
  "auth/updateStaffStatus",
  async ({ userId, isActive }, thunkAPI) => {
    try {
      const response = await API.patch(`/auth/${userId}/status`, { isActive });

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update staff status",
      );
    }
  },
);

// Get one staff member by ID
export const getStaffById = createAsyncThunk(
  "auth/getStaffById",
  async (userId, thunkAPI) => {
    try {
      const response = await API.get(`/auth/staff/${userId}`);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch staff details",
      );
    }
  },
);

// Update staff details
export const updateStaff = createAsyncThunk(
  "auth/updateStaff",
  async ({ userId, staffData }, thunkAPI) => {
    try {
      const response = await API.patch(`/auth/${userId}/update`, staffData);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to update staff details",
      );
    }
  },
);

export const getActiveDoctors = createAsyncThunk(
  "auth/getActiveDoctors",
  async (_, thunkAPI) => {
    try {
      const response = await API.get("/auth/active-doctors");
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch active doctors",
      );
    }
  },
);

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

// Reset Staff Password
export const resetStaffPassword = createAsyncThunk(
  "auth/resetStaffPassword",
  async ({ userId, newPassword }, thunkAPI) => {
    try {
      const response = await API.patch(`/auth/${userId}/reset-password`, {
        newPassword,
      });

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to reset staff password",
      );
    }
  },
);

// Get logged-in user's complete profile
export const getMyProfile = createAsyncThunk(
  "auth/getMyProfile",
  async (_, thunkAPI) => {
    try {
      const response = await API.get("/auth/my-profile");

      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch your profile",
      );
    }
  },
);

// Initial State
const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  authChecked: false,

  staffLoading: false,
  staffError: null,
  createdStaff: null,

  // Get all staff
  staffList: [],
  staffListLoading: false,
  staffListError: null,
  staffPagination: null,

  staffStatusLoading: false,
  staffStatusError: null,

  selectedStaff: null,
  staffDetailsLoading: false,
  staffDetailsError: null,

  staffUpdateLoading: false,
  staffUpdateError: null,

  resetPasswordLoading: false,
  resetPasswordError: null,
  resetPasswordSuccess: null,

  myProfile: null,
  myProfileLoading: false,
  myProfileError: null,
};
// Auth Slice
const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Signin User
      .addCase(signinUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signinUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(signinUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.authChecked = true;
        state.user = action.payload.data;
        state.isAuthenticated = true;
        state.error = null;
      })

      .addCase(getCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.authChecked = true;
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Change Password
      .addCase(changePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.loading = false;

        if (state.user) {
          state.user.mustChangePassword = false;
        }

        state.error = null;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Logout User
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;

        state.myProfile = null;
        state.selectedStaff = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create Staff
      .addCase(createStaff.pending, (state) => {
        state.staffLoading = true;
        state.staffError = null;
        state.createdStaff = null;
      })

      .addCase(createStaff.fulfilled, (state, action) => {
        state.staffLoading = false;
        state.createdStaff = action.payload;
        state.staffError = null;
      })

      .addCase(createStaff.rejected, (state, action) => {
        state.staffLoading = false;
        state.staffError = action.payload;
      })

      .addCase(getAllStaff.pending, (state) => {
        state.staffListLoading = true;
        state.staffListError = null;
      })

      .addCase(getAllStaff.fulfilled, (state, action) => {
        state.staffListLoading = false;

        // Store staff array
        state.staffList = action.payload.data || [];

        // Store pagination details
        state.staffPagination = action.payload.pagination || null;

        state.staffListError = null;
      })

      .addCase(getAllStaff.rejected, (state, action) => {
        state.staffListLoading = false;
        state.staffListError = action.payload;
      })

      .addCase(updateStaffStatus.pending, (state) => {
        state.staffListLoading = true;
        state.staffListError = null;
      })

      .addCase(updateStaffStatus.fulfilled, (state, action) => {
        state.staffListLoading = false;

        const updatedStaff = action.payload.data;

        state.staffList = state.staffList.map((staff) =>
          staff._id === updatedStaff._id
            ? { ...staff, isActive: updatedStaff.isActive }
            : staff,
        );

        state.staffListError = null;
      })

      .addCase(updateStaffStatus.rejected, (state, action) => {
        state.staffListLoading = false;
        state.staffListError = action.payload;
      })

      // Get staff details
      .addCase(getStaffById.pending, (state) => {
        state.staffDetailsLoading = true;
        state.staffDetailsError = null;
        state.selectedStaff = null;
      })

      .addCase(getStaffById.fulfilled, (state, action) => {
        state.staffDetailsLoading = false;
        state.selectedStaff = action.payload.data;
      })

      .addCase(getStaffById.rejected, (state, action) => {
        state.staffDetailsLoading = false;
        state.staffDetailsError = action.payload;
      })

      // Update staff details
      .addCase(updateStaff.pending, (state) => {
        state.staffUpdateLoading = true;
        state.staffUpdateError = null;
      })

      .addCase(updateStaff.fulfilled, (state, action) => {
        state.staffUpdateLoading = false;

        const updatedStaff = action.payload.data;

        state.selectedStaff = updatedStaff;

        state.staffList = state.staffList.map((staff) =>
          staff._id === updatedStaff._id ? updatedStaff : staff,
        );
      })

      .addCase(updateStaff.rejected, (state, action) => {
        state.staffUpdateLoading = false;
        state.staffUpdateError = action.payload;
      })

      .addCase(getActiveDoctors.pending, (state) => {
        state.activeDoctorsLoading = true;
        state.activeDoctorsError = null;
      })

      .addCase(getActiveDoctors.fulfilled, (state, action) => {
        state.activeDoctorsLoading = false;
        state.activeDoctors = action.payload.data || [];
        state.activeDoctorsError = null;
      })

      .addCase(getActiveDoctors.rejected, (state, action) => {
        state.activeDoctorsLoading = false;
        state.activeDoctorsError = action.payload;
      })

      .addCase(resetStaffPassword.pending, (state) => {
        state.resetPasswordLoading = true;
        state.resetPasswordError = null;
        state.resetPasswordSuccess = null;
      })

      .addCase(resetStaffPassword.fulfilled, (state, action) => {
        state.resetPasswordLoading = false;
        state.resetPasswordError = null;
        state.resetPasswordSuccess = action.payload.message;
      })

      .addCase(resetStaffPassword.rejected, (state, action) => {
        state.resetPasswordLoading = false;
        state.resetPasswordError = action.payload;
        state.resetPasswordSuccess = null;
      })

      .addCase(getMyProfile.pending, (state) => {
        state.myProfileLoading = true;
        state.myProfileError = null;
      })

      .addCase(getMyProfile.fulfilled, (state, action) => {
        state.myProfileLoading = false;
        state.myProfile = action.payload.data;
        state.myProfileError = null;
      })

      .addCase(getMyProfile.rejected, (state, action) => {
        state.myProfileLoading = false;
        state.myProfileError = action.payload;
      });
  },
});

export const { clearAuthError } = authSlice.actions;

export default authSlice.reducer;
