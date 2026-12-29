import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  UserRound,
  Phone,
  MapPin,
  CalendarDays,
  Save,
  LoaderCircle,
  Mail,
  Droplet,
  Stethoscope,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { createPatient } from "../features/patients/PatientSlice";
import { getActiveDoctors } from "../features/auth/authSlice";

const initialFormData = {
  name: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  email: "",
  address: "",
  bloodGroup: "Unknown",
  emergencyContactPhone: "",
  assignedDoctor: "",
};

const AddPatient = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { loading, error } = useSelector((state) => state.patients);

  const {
    user,
    activeDoctors = [],
    activeDoctorsLoading,
    activeDoctorsError,
  } = useSelector((state) => state.auth);

  const currentUser = user?.data?.user || user?.user || user?.data || user;

  const role = currentUser?.role?.toLowerCase();

  const isAdminOrReceptionist = role === "admin" || role === "receptionist";

  const [formData, setFormData] = useState(initialFormData);
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const successTimerRef = useRef(null);

  // Fetch active doctors for Admin and Receptionist.
  useEffect(() => {
    if (isAdminOrReceptionist) {
      dispatch(getActiveDoctors());
    }
  }, [dispatch, isAdminOrReceptionist]);

  // Clear success timer when component unmounts.
  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setValidationError("");
    setSuccessMessage("");

    const {
      name,
      dateOfBirth,
      gender,
      phone,
      email,
      address,
      emergencyContactPhone,
      assignedDoctor,
    } = formData;

    // Required field validation.
    if (
      !name.trim() ||
      !dateOfBirth ||
      !gender ||
      !phone.trim() ||
      !address.trim()
    ) {
      setValidationError("Please fill in all required fields.");
      return;
    }

    // Phone validation.
    if (!/^[0-9]{10}$/.test(phone.trim())) {
      setValidationError("Please enter a valid 10-digit phone number.");
      return;
    }

    // Emergency contact validation.
    if (
      emergencyContactPhone.trim() &&
      !/^[0-9]{10}$/.test(emergencyContactPhone.trim())
    ) {
      setValidationError(
        "Please enter a valid 10-digit emergency contact number.",
      );
      return;
    }

    // Email validation.
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    // Admin and Receptionist must select a doctor.
    if (isAdminOrReceptionist && !assignedDoctor) {
      setValidationError("Please select a doctor for this patient.");
      return;
    }

    const patientData = {
      name: name.trim(),
      dateOfBirth,
      gender,
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      bloodGroup: formData.bloodGroup,
      emergencyContactPhone: emergencyContactPhone.trim(),
    };

    // Doctor is assigned automatically by the backend.
    if (isAdminOrReceptionist) {
      patientData.assignedDoctor = assignedDoctor;
    }

    try {
      // Create patient in the backend.
      await dispatch(createPatient(patientData)).unwrap();

      // Clear all form fields immediately.
      setFormData({ ...initialFormData });

      // Clear validation and Redux error display.
      setValidationError("");

      // Show success message.
      setSuccessMessage("Patient created successfully!");

      // Clear any previous success timer.
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }

      // Keep success message visible for 4 seconds.
      successTimerRef.current = setTimeout(() => {
        setSuccessMessage("");

        // Admin and Doctor go to Patients after 4 seconds.
        // Receptionist remains on Add Patient.
        if (role !== "receptionist") {
          navigate("/patients", { replace: true });
        }
      }, 4000);
    } catch (err) {
      setValidationError(
        typeof err === "string"
          ? err
          : err?.message || "Unable to register patient. Please try again.",
      );
    }
  };

  const inputClass =
    "w-full bg-transparent outline-none text-[#23483F] placeholder:text-[#9AA99F]";

  const wrapperClass =
    "flex items-center gap-3 rounded-xl border border-[#DCE7DF] bg-white px-4 py-3.5 transition focus-within:border-[#476457] focus-within:ring-2 focus-within:ring-[#DCE7DF]";

  const labelClass = "block text-sm font-semibold text-[#476457]";

  return (
    <div className="min-h-screen bg-[#F3F6F3] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-7 flex items-center gap-4">
          <button
            type="button"
            onClick={() =>
              navigate(role === "receptionist" ? "/addpatient" : "/patients")
            }
            className="rounded-xl border border-[#DCE7DF] bg-white p-3 text-[#476457] transition hover:bg-[#DCE7DF]"
          >
            <ArrowLeft size={20} />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-[#23483F]">
              Add New Patient
            </h1>
            <p className="mt-1 text-sm text-[#82968A]">
              Register a new patient in MediTrack.
            </p>
          </div>
        </div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Personal Information */}
          <section className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
                <UserRound size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#23483F]">
                  Personal Information
                </h2>
                <p className="text-sm text-[#82968A]">
                  Enter the patient's basic details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {/* Patient Name */}
              <div className="space-y-2">
                <label className={labelClass}>Patient Name *</label>

                <div className={wrapperClass}>
                  <UserRound size={18} className="text-[#82968A]" />
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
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
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    max={new Date().toISOString().split("T")[0]}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <label className={labelClass}>Gender *</label>

                <div className={wrapperClass}>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Blood Group */}
              <div className="space-y-2">
                <label className={labelClass}>Blood Group</label>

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

          {/* Doctor Assignment */}
          {isAdminOrReceptionist && (
            <section className="rounded-2xl border-2 border-[#476457] bg-[#EAF1EC] p-5 shadow-sm md:p-7">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-[#23483F] p-3 text-white">
                  <Stethoscope size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-[#23483F]">
                    Doctor Assignment *
                  </h2>
                  <p className="text-sm text-[#476457]">
                    Select the doctor responsible for this patient.
                  </p>
                </div>
              </div>

              <label className="mb-2 block text-sm font-semibold text-[#23483F]">
                Assign Doctor
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#B8CBBE] bg-white px-4 py-3.5 focus-within:ring-2 focus-within:ring-[#B8CBBE]">
                <Stethoscope size={19} className="shrink-0 text-[#476457]" />

                <select
                  name="assignedDoctor"
                  value={formData.assignedDoctor}
                  onChange={handleChange}
                  disabled={activeDoctorsLoading || !!activeDoctorsError}
                  className={inputClass}
                >
                  <option value="">
                    {activeDoctorsLoading
                      ? "Loading doctors..."
                      : activeDoctorsError
                        ? "Unable to load doctors"
                        : "Select a doctor"}
                  </option>

                  {activeDoctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.userName}
                      {doctor.specialization
                        ? ` - ${doctor.specialization}`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              {activeDoctorsLoading && (
                <p className="mt-3 flex items-center gap-2 text-sm text-[#476457]">
                  <LoaderCircle size={15} className="animate-spin" />
                  Fetching active doctors...
                </p>
              )}

              {activeDoctorsError && (
                <p className="mt-3 text-sm text-red-600">
                  {activeDoctorsError}
                </p>
              )}

              {!activeDoctorsLoading &&
                !activeDoctorsError &&
                activeDoctors.length === 0 && (
                  <p className="mt-3 text-sm text-red-600">
                    No active doctors found. Please activate or create a doctor
                    account first.
                  </p>
                )}
            </section>
          )}

          {/* Contact Information */}
          <section className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
                <Phone size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#23483F]">
                  Contact Information
                </h2>
                <p className="text-sm text-[#82968A]">
                  Enter the patient's contact details.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {/* Phone */}
              <div className="space-y-2">
                <label className={labelClass}>Phone Number *</label>

                <div className={wrapperClass}>
                  <Phone size={18} className="text-[#82968A]" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit phone number"
                    maxLength={10}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className={labelClass}>Email Address</label>

                <div className={wrapperClass}>
                  <Mail size={18} className="text-[#82968A]" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="space-y-2">
                <label className={labelClass}>Emergency Contact Number</label>

                <div className={wrapperClass}>
                  <Phone size={18} className="text-[#82968A]" />
                  <input
                    type="tel"
                    name="emergencyContactPhone"
                    value={formData.emergencyContactPhone}
                    onChange={handleChange}
                    placeholder="10-digit emergency number"
                    maxLength={10}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2 md:col-span-2">
                <label className={labelClass}>Address *</label>

                <div className={wrapperClass}>
                  <MapPin
                    size={18}
                    className="mt-0.5 shrink-0 text-[#82968A]"
                  />

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter complete address"
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Validation Error */}
          {(validationError || error) && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>{validationError || error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() =>
                navigate(role === "receptionist" ? "/addpatient" : "/patients")
              }
              className="rounded-xl border border-[#DCE7DF] bg-white px-6 py-3 font-semibold text-[#476457] transition hover:bg-[#EAF1EC]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                (isAdminOrReceptionist &&
                  (activeDoctorsLoading ||
                    !!activeDoctorsError ||
                    activeDoctors.length === 0))
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-6 py-3 font-semibold text-white transition hover:bg-[#476457] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Register Patient
                </>
              )}
            </button>
          </div>

          {/* Success Message - Bottom of Form */}
          <AnimatePresence>
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: 8, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800"
                >
                  <CheckCircle2 size={22} className="shrink-0 text-green-600" />

                  <div>
                    <p className="text-sm font-semibold">{successMessage}</p>
                    <p className="mt-0.5 text-xs text-green-700">
                      The patient details have been saved successfully.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>
      </div>
    </div>
  );
};

export default AddPatient;
