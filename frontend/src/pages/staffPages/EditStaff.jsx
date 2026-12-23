import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Save,
  UserRound,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  ShieldCheck,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { getStaffById, updateUser } from "../../features/auth/authSlice";

// Convert date into YYYY-MM-DD for input type="date"
const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toISOString().split("T")[0];
};

const EditStaff = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userId } = useParams();

  const {
    selectedStaff,
    staffDetailsLoading,
    staffDetailsError,
    staffUpdateLoading,
    staffUpdateError,
  } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    aadhaarNumber: "",
    panNumber: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    employeeId: "",
    joiningDate: "",
    role: "",
    specialization: "",
  });

  const [validationError, setValidationError] = useState("");

  // 1. Fetch staff details when page loads
  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const response = await dispatch(getStaffById(userId)).unwrap();

        const staff = response.data;

        setFormData({
          userName: staff.userName || "",
          email: staff.email || "",
          phone: staff.phone || "",
          dateOfBirth: formatDate(staff.dateOfBirth),
          gender: staff.gender || "",
          aadhaarNumber: "",
          panNumber: "",
          address: staff.address || "",
          city: staff.city || "",
          state: staff.state || "",
          pinCode: staff.pinCode || "",
          employeeId: staff.employeeId || "",
          joiningDate: formatDate(staff.joiningDate),
          role: staff.role || "",
          specialization: staff.specialization || "",
        });
      } catch (error) {
        console.error("Failed to fetch staff:", error);
      }
    };

    if (userId) {
      fetchStaff();
    }
  }, [dispatch, userId]);

  // 2. Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationError("");
  };

  // 3. Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError("");

    // Basic frontend validation
    if (
      !formData.userName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.dateOfBirth ||
      !formData.gender ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.state.trim() ||
      !formData.pinCode.trim() ||
      !formData.employeeId.trim() ||
      !formData.joiningDate ||
      !formData.role
    ) {
      setValidationError("Please fill in all required fields.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setValidationError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (!/^\d{6}$/.test(formData.pinCode)) {
      setValidationError("PIN code must contain exactly 6 digits.");
      return;
    }

    if (formData.role === "doctor" && !formData.specialization.trim()) {
      setValidationError("Specialization is required for doctors.");
      return;
    }

    // Aadhaar and PAN are optional during editing.
    // Send them only when the admin enters a new value.
    if (formData.aadhaarNumber && !/^\d{12}$/.test(formData.aadhaarNumber)) {
      setValidationError("Aadhaar number must contain exactly 12 digits.");
      return;
    }

    if (
      formData.panNumber &&
      !/^[A-Z]{5}\d{4}[A-Z]$/.test(formData.panNumber.toUpperCase())
    ) {
      setValidationError("Please enter a valid PAN number.");
      return;
    }

    const staffData = {
      userName: formData.userName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      address: formData.address.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pinCode: formData.pinCode.trim(),
      employeeId: formData.employeeId.trim(),
      joiningDate: formData.joiningDate,
      role: formData.role,
      specialization:
        formData.role === "doctor" ? formData.specialization.trim() : "",
    };

    // Include sensitive fields only if new values were entered
    if (formData.aadhaarNumber.trim()) {
      staffData.aadhaarNumber = formData.aadhaarNumber.trim();
    }

    if (formData.panNumber.trim()) {
      staffData.panNumber = formData.panNumber.trim().toUpperCase();
    }

    try {
      await dispatch(
        updateUser({
          userId,
          staffData,
        }),
      ).unwrap();

      navigate("/staff", { replace: true });
    } catch (error) {
      console.error("Failed to update staff:", error);
    }
  };

  // Reusable input component
  const InputField = ({
    label,
    name,
    value,
    onChange,
    type = "text",
    placeholder,
    icon: Icon,
    required = true,
    maxLength,
    pattern,
    helperText,
  }) => (
    <div className="space-y-2">
      <label htmlFor={name} className="text-sm font-semibold text-[#23483F]">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#789087]"
          />
        )}

        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          pattern={pattern}
          className={`w-full rounded-xl border border-[#DCE7DF] bg-white py-3 ${
            Icon ? "pl-10" : "px-4"
          } pr-4 text-sm text-[#23483F] outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF]`}
        />
      </div>

      {helperText && <p className="text-xs text-gray-500">{helperText}</p>}
    </div>
  );

  // Loading screen
  if (staffDetailsLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <LoaderCircle className="animate-spin text-[#476457]" size={35} />
        <p className="text-sm text-[#476457] font-medium">
          Loading staff details...
        </p>
      </div>
    );
  }

  // Fetch error
  if (staffDetailsError || !selectedStaff) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <AlertCircle size={40} className="text-red-500" />

        <p className="text-red-600 font-medium text-center">
          {staffDetailsError || "Unable to load staff details."}
        </p>

        <button
          onClick={() => navigate("/staff")}
          className="px-5 py-2.5 rounded-xl bg-[#23483F] text-white text-sm font-medium"
        >
          Back to Staff List
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F6F3] px-4 py-6 md:px-8 md:py-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <button
              onClick={() => navigate("/staff")}
              className="flex items-center gap-2 text-sm text-[#476457] hover:text-[#23483F] mb-3 font-medium"
            >
              <ArrowLeft size={17} />
              Back to Staff List
            </button>

            <h1 className="text-2xl md:text-3xl font-bold text-[#23483F]">
              Edit Staff Details
            </h1>

            <p className="text-sm text-[#789087] mt-2">
              Update personal and employment information.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-[#DCE7DF] px-4 py-3 text-[#23483F]">
            <ShieldCheck size={20} />
            <span className="text-sm font-semibold">Admin Access</span>
          </div>
        </motion.div>

        {/* Form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="bg-white rounded-2xl border border-[#E2EBE5] shadow-sm p-5 md:p-8 space-y-8"
        >
          {/* Validation and API error */}
          {(validationError || staffUpdateError) && (
            <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-100 p-4 text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p className="text-sm">{validationError || staffUpdateError}</p>
            </div>
          )}

          {/* Personal Details */}
          <section>
            <div className="flex items-center gap-2 mb-5">
              <UserRound className="text-[#476457]" size={21} />
              <h2 className="text-lg font-bold text-[#23483F]">
                Personal Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InputField
                label="Full Name"
                name="userName"
                value={formData.userName}
                onChange={handleChange}
                placeholder="Enter full name"
                icon={UserRound}
              />

              <InputField
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                icon={Mail}
              />

              <InputField
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="10 digit phone number"
                icon={Phone}
                maxLength={10}
                pattern="[0-9]{10}"
              />

              <InputField
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
                icon={CalendarDays}
              />

              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#23483F]">
                  Gender <span className="text-red-500">*</span>
                </label>

                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-[#DCE7DF] bg-white px-4 py-3 text-sm text-[#23483F] outline-none focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF]"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </section>

          <div className="border-t border-[#E8EFEA]" />

          {/* Address Details */}
          <section>
            <div className="flex items-center gap-2 mb-5">
              <MapPin className="text-[#476457]" size={21} />
              <h2 className="text-lg font-bold text-[#23483F]">
                Address Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <InputField
                  label="Full Address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  icon={MapPin}
                />
              </div>

              <InputField
                label="City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
              />

              <InputField
                label="State"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="Enter state"
              />

              <InputField
                label="PIN Code"
                name="pinCode"
                value={formData.pinCode}
                onChange={handleChange}
                placeholder="6 digit PIN code"
                maxLength={6}
                pattern="[0-9]{6}"
              />
            </div>
          </section>

          <div className="border-t border-[#E8EFEA]" />

          {/* Identity Details */}
          <section>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="text-[#476457]" size={21} />
              <h2 className="text-lg font-bold text-[#23483F]">
                Identity Information
              </h2>
            </div>

            <p className="text-xs text-gray-500 mb-5">
              Leave these fields blank to keep the existing encrypted identity
              details unchanged.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InputField
                label="Replace Aadhaar Number"
                name="aadhaarNumber"
                value={formData.aadhaarNumber}
                onChange={handleChange}
                placeholder="Enter new 12 digit Aadhaar"
                required={false}
                maxLength={12}
                pattern="[0-9]{12}"
                helperText="Optional. Enter only if you want to replace it."
              />

              <InputField
                label="Replace PAN Number"
                name="panNumber"
                value={formData.panNumber}
                onChange={handleChange}
                placeholder="Enter new PAN number"
                required={false}
                maxLength={10}
                helperText="Optional. Enter only if you want to replace it."
              />
            </div>
          </section>

          <div className="border-t border-[#E8EFEA]" />

          {/* Employment Details */}
          <section>
            <div className="flex items-center gap-2 mb-5">
              <Briefcase className="text-[#476457]" size={21} />
              <h2 className="text-lg font-bold text-[#23483F]">
                Employment Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InputField
                label="Employee ID"
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                placeholder="Enter employee ID"
                icon={Briefcase}
              />

              <InputField
                label="Joining Date"
                name="joiningDate"
                type="date"
                value={formData.joiningDate}
                onChange={handleChange}
                icon={CalendarDays}
              />

              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#23483F]">
                  Staff Role <span className="text-red-500">*</span>
                </label>

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-[#DCE7DF] bg-white px-4 py-3 text-sm text-[#23483F] outline-none focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF]"
                >
                  <option value="">Select role</option>
                  <option value="doctor">Doctor</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="accountant">Accountant</option>
                </select>
              </div>

              {formData.role === "doctor" && (
                <InputField
                  label="Specialization"
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  placeholder="e.g. Cardiologist"
                  icon={Briefcase}
                />
              )}
            </div>
          </section>

          {/* Footer Actions */}
          <div className="border-t border-[#E8EFEA] pt-6 flex flex-col-reverse sm:flex-row justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate("/staff")}
              disabled={staffUpdateLoading}
              className="px-6 py-3 rounded-xl border border-[#DCE7DF] text-[#476457] font-semibold text-sm hover:bg-[#F3F6F3] transition disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={staffUpdateLoading}
              className="flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#23483F] text-white font-semibold text-sm hover:bg-[#476457] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {staffUpdateLoading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
};

export default EditStaff;
