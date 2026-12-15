import { motion } from "motion/react";
import {
  ArrowLeft,
  UserRound,
  Phone,
  MapPin,
  CalendarDays,
  Users,
  UserPlus,
  Save,
  LoaderCircle,
  Mail,
  Droplet,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createPatient } from "../features/patients/patientSlice"; 

function AddPatient() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux states
  const { loading, error } = useSelector((state) => state.patients);

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    dateOfBirth: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    bloodGroup: "Unknown",
    emergencyContactPhone: "",
  });

  // Local validation error
  const [validationError, setValidationError] = useState("");

  // Common styles
  const inputClass =
    "w-full bg-transparent px-3 py-3 text-sm text-[#23483F] outline-none placeholder:text-[#A2B0A6]";

  const wrapperClass =
    "flex items-center rounded-xl border border-[#DCE6DE] px-3 transition focus-within:border-[#648875] focus-within:ring-2 focus-within:ring-[#DCE7DF]";

  const labelClass = "text-sm font-medium text-[#40594C]";

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationError("");
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    setValidationError("");

    // Required field validation
    if (
      !formData.name.trim() ||
      !formData.dateOfBirth ||
      !formData.gender ||
      !formData.phone.trim() ||
      !formData.address.trim()
    ) {
      setValidationError("Please fill in all required fields.");
      return;
    }

    // Phone validation
    const phoneRegex = /^[0-9]{10}$/;

    if (!phoneRegex.test(formData.phone.trim())) {
      setValidationError("Please enter a valid 10 digit phone number.");
      return;
    }

    // Optional email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (formData.email.trim() && !emailRegex.test(formData.email.trim())) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    // Optional emergency phone validation
    if (
      formData.emergencyContactPhone.trim() &&
      !phoneRegex.test(formData.emergencyContactPhone.trim())
    ) {
      setValidationError(
        "Please enter a valid 10 digit emergency contact number.",
      );
      return;
    }

    try {
      const result = await dispatch(
        createPatient({
          ...formData,
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          address: formData.address.trim(),
          emergencyContactPhone: formData.emergencyContactPhone.trim(),
        }),
      ).unwrap();

      console.log("Patient registered successfully:", result);

      navigate("/patients");
    } catch (err) {
      console.error("Patient registration failed:", err);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate("/patients")}
            className="mb-3 flex items-center gap-2 text-sm font-medium text-[#476457] transition hover:text-[#23483F]"
          >
            <ArrowLeft size={17} />
            Back to Patients
          </button>

          <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
            Register New Patient
          </h1>

          <p className="mt-1 text-sm text-[#718579]">
            Add a new patient to your clinic records.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCE7DF] text-[#23483F]">
          <UserPlus size={24} />
        </div>
      </div>

      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="overflow-hidden rounded-2xl border border-[#E1E9E2] bg-white shadow-sm"
      >
        {/* Card Header */}
        <div className="border-b border-[#E8EEE9] bg-[#F8FAF8] px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCE7DF] text-[#23483F]">
              <UserRound size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-[#23483F]">Patient Details</h2>

              <p className="text-xs text-[#84958A]">
                Enter the patient's information
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8 p-6 sm:p-8">
          {/* API Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Validation Error */}
          {validationError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {validationError}
            </div>
          )}

          {/* Personal Information */}
          <section>
            <div className="mb-5 flex items-center gap-2">
              <Users size={18} className="text-[#476457]" />

              <h3 className="font-semibold text-[#23483F]">
                Personal Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Patient Name */}
              <div className="space-y-2">
                <label className={labelClass}>Patient Name *</label>

                <div className={wrapperClass}>
                  <UserRound size={18} className="text-[#82968A]" />

                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    type="text"
                    placeholder="Enter patient name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Date of Birth */}
              <div className="space-y-2">
                <label className={labelClass}>Date of Birth *</label>

                <div className={wrapperClass}>
                  <CalendarDays size={18} className="text-[#82968A]" />

                  <input
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    type="date"
                    max={new Date().toISOString().split("T")[0]}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <label className={labelClass}>Gender *</label>

                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#DCE6DE] bg-white px-4 py-3 text-sm text-[#476457] outline-none focus:border-[#648875] focus:ring-2 focus:ring-[#DCE7DF]"
                >
                  <option value="" disabled>
                    Select gender
                  </option>

                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Blood Group */}
              <div className="space-y-2">
                <label className={labelClass}>
                  Blood Group
                  <span className="ml-1 text-xs text-[#84958A]">
                    (Optional)
                  </span>
                </label>

                <div className={wrapperClass}>
                  <Droplet size={18} className="text-[#82968A]" />

                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="Unknown">Unknown</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Contact Information */}
          <section>
            <div className="mb-5 flex items-center gap-2">
              <Phone size={18} className="text-[#476457]" />

              <h3 className="font-semibold text-[#23483F]">
                Contact Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Phone */}
              <div className="space-y-2">
                <label className={labelClass}>Phone Number *</label>

                <div className={wrapperClass}>
                  <Phone size={18} className="text-[#82968A]" />

                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    type="tel"
                    maxLength={10}
                    placeholder="Enter 10 digit phone number"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className={labelClass}>
                  Email Address
                  <span className="ml-1 text-xs text-[#84958A]">
                    (Optional)
                  </span>
                </label>

                <div className={wrapperClass}>
                  <Mail size={18} className="text-[#82968A]" />

                  <input
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    type="email"
                    placeholder="Enter email address"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="space-y-2 md:col-span-2">
                <label className={labelClass}>
                  Emergency Contact Phone
                  <span className="ml-1 text-xs text-[#84958A]">
                    (Optional)
                  </span>
                </label>

                <div className={wrapperClass}>
                  <Phone size={18} className="text-[#82968A]" />

                  <input
                    name="emergencyContactPhone"
                    value={formData.emergencyContactPhone}
                    onChange={handleChange}
                    type="tel"
                    maxLength={10}
                    placeholder="Enter emergency contact number"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2 md:col-span-2">
                <label className={labelClass}>Address *</label>

                <div className="flex items-start rounded-xl border border-[#DCE6DE] px-3 transition focus-within:border-[#648875] focus-within:ring-2 focus-within:ring-[#DCE7DF]">
                  <MapPin size={18} className="mt-3 text-[#82968A]" />

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter complete address"
                    className="w-full resize-none bg-transparent px-3 py-3 text-sm text-[#23483F] outline-none placeholder:text-[#A2B0A6]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Form Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-[#E8EEE9] pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/patients")}
              className="rounded-xl border border-[#DCE6DE] px-6 py-3 text-sm font-semibold text-[#476457] transition hover:bg-[#F3F6F3]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#315C4F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Register Patient
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>

      <p className="text-center text-xs text-[#84958A]">
        MediTrack · Patient Management System
      </p>
    </div>
  );
}

export default AddPatient;
