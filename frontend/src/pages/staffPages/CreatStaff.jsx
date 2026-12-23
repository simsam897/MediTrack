import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  UserPlus,
  User,
  BriefcaseBusiness,
  MapPin,
  ShieldCheck,
  ArrowLeft,
  Save,
} from "lucide-react";

import { createStaff } from "../../features/auth/authSlice";

const initialFormData = {
  userName: "",
  email: "",
  phone: "",
  password: "",
  role: "",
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
  specialization: "",
};

const CreateStaff = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { staffLoading, staffError } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState(initialFormData);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "panNumber" ? value.toUpperCase() : value,
    }));

    setFormError("");
    setSuccessMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setFormError("");
    setSuccessMessage("");

    // Additional field validation
    if (!/^\d{10}$/.test(formData.phone)) {
      setFormError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (!/^\d{12}$/.test(formData.aadhaarNumber)) {
      setFormError("Aadhaar number must contain exactly 12 digits.");
      return;
    }

    if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(formData.panNumber)) {
      setFormError("Please enter a valid PAN number.");
      return;
    }

    if (!/^\d{6}$/.test(formData.pinCode)) {
      setFormError("PIN code must contain exactly 6 digits.");
      return;
    }

    if (formData.password.length < 8) {
      setFormError("Temporary password must contain at least 8 characters.");
      return;
    }

    if (formData.role === "doctor" && !formData.specialization.trim()) {
      setFormError("Specialization is required for doctors.");
      return;
    }

    try {
      const staffData = {
        ...formData,
        specialization:
          formData.role === "doctor" ? formData.specialization : "",
      };

      const response = await dispatch(createStaff(staffData)).unwrap();

      setSuccessMessage(
        response?.message || "Staff account created successfully.",
      );

      setFormData(initialFormData);
    } catch (error) {
      setFormError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to create staff account.",
      );
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#476457]/10";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto max-w-5xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[#476457]">
            <UserPlus size={21} />
            <span className="text-sm font-medium">Staff Management</span>
          </div>

          <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
            Create New Staff
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Register a new employee in your clinic.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
        >
          <ArrowLeft size={17} />
          Back
        </button>
      </div>

      {/* Form Card */}
      <div className="overflow-hidden rounded-2xl border border-[#E5ECE6] bg-white shadow-sm">
        <div className="flex items-center gap-3 bg-[#23483F] px-6 py-5 text-white">
          <div className="rounded-xl bg-white/10 p-2.5">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h2 className="font-semibold">Employee Information</h2>
            <p className="mt-1 text-xs text-white/70">
              All applicable fields are compulsory.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 p-5 sm:p-8">
          {/* Messages */}
          {(formError || staffError) && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {formError || staffError}
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {successMessage}
            </div>
          )}

          {/* Personal Information */}
          <section>
            <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
              <User size={19} className="text-[#476457]" />
              <h3 className="font-semibold text-[#23483F]">
                Personal Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Username *</label>
                <input
                  name="userName"
                  value={formData.userName}
                  onChange={handleChange}
                  placeholder="Enter username"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@gmail.com"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit phone number"
                  maxLength={10}
                  inputMode="numeric"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Gender *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Temporary Password *</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Aadhaar Number *</label>
                <input
                  name="aadhaarNumber"
                  value={formData.aadhaarNumber}
                  onChange={handleChange}
                  placeholder="12-digit Aadhaar number"
                  maxLength={12}
                  inputMode="numeric"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>PAN Number *</label>
                <input
                  name="panNumber"
                  value={formData.panNumber}
                  onChange={handleChange}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </section>

          {/* Employment Information */}
          <section>
            <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
              <BriefcaseBusiness size={19} className="text-[#476457]" />
              <h3 className="font-semibold text-[#23483F]">
                Employment Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Employee ID *</label>
                <input
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="e.g. EMP-001"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Joining Date *</label>
                <input
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Staff Role *</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select staff role</option>
                  <option value="doctor">Doctor</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="accountant">Accountant</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {formData.role === "doctor" && (
                <div>
                  <label className={labelClass}>Specialization *</label>
                  <input
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    placeholder="e.g. General Physician"
                    className={inputClass}
                    required
                  />
                </div>
              )}
            </div>
          </section>

          {/* Address Information */}
          <section>
            <div className="mb-5 flex items-center gap-2 border-b border-gray-100 pb-3">
              <MapPin size={19} className="text-[#476457]" />
              <h3 className="font-semibold text-[#23483F]">
                Address Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Full Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter complete residential address"
                  rows={3}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>City *</label>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>State *</label>
                <input
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>PIN Code *</label>
                <input
                  name="pinCode"
                  value={formData.pinCode}
                  onChange={handleChange}
                  placeholder="6-digit PIN code"
                  maxLength={6}
                  inputMode="numeric"
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </section>

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <motion.button
              type="submit"
              disabled={staffLoading}
              whileHover={{ scale: staffLoading ? 1 : 1.02 }}
              whileTap={{ scale: staffLoading ? 1 : 0.98 }}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-7 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#19382F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {staffLoading ? "Creating Staff..." : "Create Staff"}
            </motion.button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default CreateStaff;
