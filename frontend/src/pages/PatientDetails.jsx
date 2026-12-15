import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  Phone,
  Hash,
  Droplets,
  MapPin,
  Mail,
  Stethoscope,
  ClipboardList,
  IndianRupee,
  Eye,
  LoaderCircle,
  AlertCircle,
  HeartPulse,
  Pill,
  RefreshCw,
} from "lucide-react";

import { fetchPatientProfile } from "../features/patients/patientSlice";

function PatientDetails() {
  const { patientId } = useParams();
  const dispatch = useDispatch();

  const { patientProfile, profileLoading, profileError } = useSelector(
    (state) => state.patients,
  );

  const patient = patientProfile?.patient;
  const visits = patientProfile?.visits || [];

  useEffect(() => {
    if (patientId) {
      dispatch(fetchPatientProfile(patientId));
    }
  }, [dispatch, patientId]);

  // Calculate age using date of birth
  const calculateAge = (dob) => {
    if (!dob) return "N/A";

    const birthDate = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return `${age} Years`;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const refreshProfile = () => {
    dispatch(fetchPatientProfile(patientId));
  };

  // Loading state
  if (profileLoading && !patientProfile) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F3F6F3]">
        <LoaderCircle size={35} className="animate-spin text-[#23483F]" />
        <p className="mt-3 text-sm text-[#789084]">
          Loading patient profile...
        </p>
      </div>
    );
  }

  // Error state
  if (profileError) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F3F6F3] px-4">
        <AlertCircle size={40} className="text-red-500" />

        <h2 className="mt-3 text-lg font-bold text-[#23483F]">
          Unable to load patient
        </h2>

        <p className="mt-2 text-center text-sm text-red-500">{profileError}</p>

        <button
          onClick={refreshProfile}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#315C50]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  if (!patient) return null;

  return (
    <div className="min-h-screen bg-[#F3F6F3] p-4 sm:p-6 lg:p-8">
      {/* Back navigation */}
      <Link
        to="/patients"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#476457] transition hover:text-[#23483F]"
      >
        <ArrowLeft size={18} />
        Back to Patients
      </Link>

      {/* Patient Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 overflow-hidden rounded-2xl border border-[#DCE7DF] bg-white shadow-sm"
      >
        <div className="bg-[#23483F] px-5 py-6 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#DCE7DF] text-[#23483F]">
                <UserRound size={32} />
              </div>

              <div className="min-w-0">
                <p className="text-sm text-[#C7D8CE]">Patient Profile</p>

                <h1 className="mt-1 break-words text-2xl font-bold text-white sm:text-3xl">
                  {patient.name}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#DCE7DF]">
                  <Hash size={15} />
                  {patient.patientId}
                </div>
              </div>
            </div>

            <Link
              to="/visits/add"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#DCE7DF] px-5 py-3 text-sm font-bold text-[#23483F] transition hover:bg-white"
            >
              <ClipboardList size={17} />
              Register New Visit
            </Link>
          </div>
        </div>

        {/* Patient information cards */}
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
          <InfoCard
            icon={<CalendarDays size={20} />}
            label="Age"
            value={calculateAge(patient.dateOfBirth)}
          />

          <InfoCard
            icon={<Phone size={20} />}
            label="Phone Number"
            value={patient.phone || "N/A"}
          />

          <InfoCard
            icon={<UserRound size={20} />}
            label="Gender"
            value={patient.gender || "N/A"}
          />

          <InfoCard
            icon={<Droplets size={20} />}
            label="Blood Group"
            value={patient.bloodGroup || "Unknown"}
          />
        </div>

        {/* Additional information */}
        <div className="grid grid-cols-1 gap-4 border-t border-[#E8EEE9] px-5 py-5 sm:grid-cols-2 sm:px-7">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="mt-1 shrink-0 text-[#789084]" />
            <div>
              <p className="text-xs text-[#789084]">Address</p>
              <p className="mt-1 text-sm font-medium text-[#23483F]">
                {patient.address || "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail size={18} className="mt-1 shrink-0 text-[#789084]" />
            <div>
              <p className="text-xs text-[#789084]">Email</p>
              <p className="mt-1 break-all text-sm font-medium text-[#23483F]">
                {patient.email || "N/A"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <UserRound size={18} className="mt-1 shrink-0 text-[#789084]" />
            <div>
              <p className="text-xs text-[#789084]">Emergency Contact</p>
              <p className="mt-1 text-sm font-medium text-[#23483F]">
                {patient.emergencyContactName || "N/A"}
              </p>
              <p className="text-xs text-[#789084]">
                {patient.emergencyContactPhone || ""}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Medical History Heading */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[#23483F] sm:text-2xl">
            Medical History
          </h2>

          <p className="mt-1 text-sm text-[#789084]">
            Complete consultation history of {patient.name}.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-[#DCE7DF] bg-white px-4 py-2.5">
          <HeartPulse size={18} className="text-[#476457]" />
          <span className="text-sm font-semibold text-[#23483F]">
            {visits.length} Total Visits
          </span>
        </div>
      </div>

      {/* Visits History */}
      {visits.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE7DF] bg-white px-5 py-16 text-center shadow-sm">
          <ClipboardList size={42} className="mx-auto text-[#A8BFAE]" />

          <h3 className="mt-4 font-semibold text-[#23483F]">
            No Medical History Yet
          </h3>

          <p className="mt-2 text-sm text-[#789084]">
            This patient does not have any recorded visits.
          </p>

          <Link
            to="/visits/add"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#315C50]"
          >
            <ClipboardList size={17} />
            Create First Visit
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visits.map((visit, index) => (
            <motion.div
              key={visit._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="overflow-hidden rounded-2xl border border-[#DCE7DF] bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="p-5 sm:p-6">
                {/* Visit top section */}
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
                      <Stethoscope size={21} />
                    </div>

                    <div>
                      <p className="text-xs text-[#789084]">
                        Consultation {visits.length - index}
                      </p>

                      <h3 className="mt-1 text-lg font-bold text-[#23483F]">
                        {visit.diagnosis || "General Consultation"}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm font-medium text-[#476457]">
                    <CalendarDays size={17} />
                    {formatDate(visit.visitDate)}
                  </div>
                </div>

                {/* Symptoms */}
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#789084]">
                    Symptoms
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {visit.symptoms?.length > 0 ? (
                      visit.symptoms.map((symptom, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-[#EAF0EB] px-3 py-1.5 text-xs font-medium text-[#476457]"
                        >
                          {symptom}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-[#789084]">
                        No symptoms recorded
                      </span>
                    )}
                  </div>
                </div>

                {/* Doctor Notes */}
                {visit.doctorNotes && (
                  <div className="mt-4 rounded-xl bg-[#F3F6F3] p-4">
                    <p className="text-xs font-semibold text-[#789084]">
                      Doctor Notes
                    </p>

                    <p className="mt-1 text-sm leading-6 text-[#476457]">
                      {visit.doctorNotes}
                    </p>
                  </div>
                )}

                {/* Medicines and amount */}
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl border border-[#E8EEE9] p-3">
                    <div className="rounded-lg bg-[#EAF0EB] p-2 text-[#476457]">
                      <Pill size={19} />
                    </div>

                    <div>
                      <p className="text-xs text-[#789084]">Medicines</p>

                      <p className="font-semibold text-[#23483F]">
                        {visit.medicines?.length || 0} Prescribed
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-[#E8EEE9] p-3">
                    <div className="rounded-lg bg-[#EAF0EB] p-2 text-[#476457]">
                      <IndianRupee size={19} />
                    </div>

                    <div>
                      <p className="text-xs text-[#789084]">Total Charged</p>

                      <p className="font-bold text-[#23483F]">
                        {formatCurrency(visit.totalCharged)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* View Details */}
                <div className="mt-5 flex justify-end border-t border-[#E8EEE9] pt-4">
                  <Link
                    to={`/visits/${visit._id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#23483F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315C50]"
                  >
                    <Eye size={17} />
                    View Visit Details
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// Reusable patient information card
function InfoCard({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-[#F3F6F3] p-4">
      <div className="rounded-lg bg-[#DCE7DF] p-2.5 text-[#23483F]">{icon}</div>

      <div className="min-w-0">
        <p className="text-xs text-[#789084]">{label}</p>

        <p className="mt-1 break-words text-sm font-bold text-[#23483F]">
          {value}
        </p>
      </div>
    </div>
  );
}

export default PatientDetails;
