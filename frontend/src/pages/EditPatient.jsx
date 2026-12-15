
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  UserRound,
  Phone,
  Mail,
  MapPin,
  CalendarDays,
  Droplet,
  Save,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  fetchPatientProfile,
  updatePatient,
} from "../features/patients/PatientSlice"

const initialForm = {
  name: "",
  dateOfBirth: "",
  gender: "",
  phone: "",
  email: "",
  address: "",
  bloodGroup: "Unknown",
  emergencyContactName: "",
  emergencyContactPhone: "",
};

const EditPatient = () => {
  const { patientId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    patientProfile,
    profileLoading,
    profileError,
    updateLoading,
    updateError,
  } = useSelector((state) => state.patients);

  const [formData, setFormData] = useState(initialForm);

  // Fetch patient details when the page loads
  useEffect(() => {
    dispatch(fetchPatientProfile(patientId));
  }, [dispatch, patientId]);

  // Fill form after patient details are fetched
  useEffect(() => {
    if (patientProfile?.patient) {
      const patient = patientProfile.patient;

      setFormData({
        name: patient.name || "",
        dateOfBirth: patient.dateOfBirth
          ? new Date(patient.dateOfBirth).toISOString().split("T")[0]
          : "",
        gender: patient.gender || "",
        phone: patient.phone || "",
        email: patient.email || "",
        address: patient.address || "",
        bloodGroup: patient.bloodGroup || "Unknown",
        emergencyContactName: patient.emergencyContactName || "",
        emergencyContactPhone: patient.emergencyContactPhone || "",
      });
    }
  }, [patientProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await dispatch(
        updatePatient({
          patientId,
          patientData: formData,
        })
      ).unwrap();

      navigate(`/patients/${patientId}`);
    } catch (error) {
      console.error("Failed to update patient:", error);
    }
  };

  if (profileLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-[#23483F]" size={32} />
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        <AlertCircle className="mb-2" size={24} />
        <p>{profileError}</p>

        <Link
          to="/patients"
          className="mt-4 inline-block font-semibold underline"
        >
          Back to patients
        </Link>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-[#DCE7DF] bg-white px-4 py-3 text-sm text-[#23483F] outline-none transition placeholder:text-[#A0ADA4] focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF]";

  const labelClass = "mb-2 block text-sm font-semibold text-[#476457]";

  return (
    <div className="min-h-screen bg-[#F3F6F3] px-4 py-6 md:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <Link
            to={`/patients/${patientId}`}
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#476457] transition hover:text-[#23483F]"
          >
            <ArrowLeft size={17} />
            Back to patient profile
          </Link>

          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#82978A]">
              Patient Management
            </p>

            <h1 className="mt-2 text-2xl font-bold text-[#23483F] md:text-3xl">
              Edit Patient
            </h1>

            <p className="mt-2 text-sm text-[#82978A]">
              Update the patient's personal and contact information.
            </p>
          </div>
        </div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm md:p-8"
        >
          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Personal Information */}
            <section>
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-[#EAF0EB] p-3 text-[#23483F]">
                  <UserRound size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-[#23483F]">
                    Personal Information
                  </h2>
                  <p className="text-xs text-[#82978A]">
                    Basic patient details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div>
                  <label className={labelClass}>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter patient name"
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
                    max={new Date().toISOString().split("T")[0]}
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
                  <label className={labelClass}>Blood Group</label>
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
            </section>

            <div className="border-t border-[#EAF0EB]" />

            {/* Contact Information */}
            <section>
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-[#EAF0EB] p-3 text-[#23483F]">
                  <Phone size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-[#23483F]">
                    Contact Information
                  </h2>
                  <p className="text-xs text-[#82978A]">
                    Patient contact details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div>
                  <label className={labelClass}>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Address *</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className={inputClass}
                    rows={3}
                    placeholder="Enter complete address"
                    required
                  />
                </div>

              </div>
            </section>

            <div className="border-t border-[#EAF0EB]" />

            {/* Emergency Contact */}
            <section>
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-[#EAF0EB] p-3 text-[#23483F]">
                  <Phone size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-[#23483F]">
                    Emergency Contact
                  </h2>
                  <p className="text-xs text-[#82978A]">
                    Optional emergency contact details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div>
                  <label className={labelClass}>Contact Name</label>
                  <input
                    type="text"
                    name="emergencyContactName"
                    value={formData.emergencyContactName}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Emergency contact name"
                  />
                </div>

                <div>
                  <label className={labelClass}>Contact Phone</label>
                  <input
                    type="tel"
                    name="emergencyContactPhone"
                    value={formData.emergencyContactPhone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Emergency contact number"
                  />
                </div>

              </div>
            </section>

            {/* Error */}
            {updateError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={18} />
                {updateError}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-[#EAF0EB] pt-6 sm:flex-row sm:justify-end">

              <Link
                to={`/patients/${patientId}`}
                className="rounded-xl border border-[#DCE7DF] px-6 py-3 text-center text-sm font-semibold text-[#476457] transition hover:bg-[#F3F6F3]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={updateLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#315C50] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updateLoading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>

            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default EditPatient;
