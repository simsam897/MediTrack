import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

import {
  UserPlus,
  Search,
  Users,
  Phone,
  Eye,
  LoaderCircle,
  UserRound,
  RefreshCw,
  Pencil,
  Trash2,
  Droplet,
  VenusAndMars,
  ChevronRight,
} from "lucide-react";

import {
  deletePatient,
  fetchPatients,
} from "../features/patients/PatientSlice";

function Patients() {
  const dispatch = useDispatch();

  const { patients, fetchLoading, fetchError, deleteLoading, deleteError } =
    useSelector((state) => state.patients);

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    dispatch(fetchPatients());
  }, [dispatch]);

  const filteredPatients = patients.filter((patient) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      patient.name?.toLowerCase().includes(search) ||
      patient.patientId?.toLowerCase().includes(search) ||
      patient.phone?.includes(search)
    );
  });

  const handleDelete = async (patientId, patientName) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${patientName}?`,
    );

    if (!confirmed) return;

    try {
      await dispatch(deletePatient(patientId)).unwrap();
    } catch (error) {
      console.error("Failed to delete patient:", error);
    }
  };

  const PatientActions = ({ patient }) => (
    <div className="grid grid-cols-3 gap-2">
      <Link
        to={`/patients/${patient.patientId}`}
        title="View patient"
        className="flex min-w-0 items-center justify-center gap-1 rounded-lg border border-[#DCE6DE] px-2 py-2 text-xs font-semibold text-[#476457] transition hover:bg-[#DCE7DF]"
      >
        <Eye size={14} />
        View
      </Link>

      <Link
        to={`/patients/${patient.patientId}/edit`}
        title="Edit patient"
        className="flex min-w-0 items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
      >
        <Pencil size={13} />
        Edit
      </Link>

      <button
        onClick={() => handleDelete(patient.patientId, patient.name)}
        disabled={deleteLoading}
        title="Delete patient"
        className="flex min-w-0 items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {deleteLoading ? (
          <LoaderCircle size={13} className="animate-spin" />
        ) : (
          <Trash2 size={13} />
        )}
        Delete
      </button>
    </div>
  );

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1250px] space-y-4 overflow-x-hidden pb-5">
      {/* Header */}
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
            Patients
          </h1>

          <p className="mt-1 text-xs text-[#718579] sm:text-sm">
            Manage and view your clinic's registered patients.
          </p>
        </div>

        <Link
          to="/patients/add"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#23483F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315C4F] sm:w-auto"
        >
          <UserPlus size={17} />
          Register Patient
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0 rounded-xl border border-[#E1E9E2] bg-white p-3 shadow-sm sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] text-[#84958A] sm:text-sm">
                Total Patients
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#23483F] sm:text-2xl">
                {patients.length}
              </h2>
            </div>

            <div className="shrink-0 rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
              <Users size={19} />
            </div>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[#E1E9E2] bg-white p-3 shadow-sm sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] text-[#84958A] sm:text-sm">
                Search Results
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#23483F] sm:text-2xl">
                {filteredPatients.length}
              </h2>
            </div>

            <div className="shrink-0 rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
              <Search size={19} />
            </div>
          </div>
        </div>
      </div>

      {/* Patient List */}
      <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#E1E9E2] bg-white shadow-sm">
        {/* Search Header */}
        <div className="flex min-w-0 flex-col gap-3 border-b border-[#E8EEE9] p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#23483F]">
              All Patients
            </h2>

            <p className="mt-1 text-xs text-[#84958A]">
              View and manage registered patient records.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-2 min-[500px]:flex-row lg:w-auto">
            <div className="flex min-w-0 flex-1 items-center rounded-lg border border-[#DCE6DE] px-3 focus-within:border-[#648875] min-[500px]:min-w-[180px] lg:w-[280px]">
              <Search size={16} className="shrink-0 text-[#82968A]" />

              <input
                type="text"
                placeholder="Search name, ID or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-w-0 bg-transparent px-2.5 py-2.5 text-xs text-[#23483F] outline-none placeholder:text-[#A2B0A6] sm:text-sm"
              />
            </div>

            <button
              onClick={() => dispatch(fetchPatients())}
              disabled={fetchLoading}
              className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE6DE] px-3 py-2.5 text-xs font-medium text-[#476457] transition hover:bg-[#F3F6F3] disabled:opacity-50 sm:text-sm"
            >
              <RefreshCw
                size={15}
                className={fetchLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Delete Error */}
        {deleteError && (
          <div className="mx-3 mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 sm:mx-4 sm:text-sm">
            {deleteError}
          </div>
        )}

        {/* Loading */}
        {fetchLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-14">
            <LoaderCircle size={28} className="animate-spin text-[#476457]" />
            <p className="text-xs text-[#84958A] sm:text-sm">
              Loading patients...
            </p>
          </div>
        ) : fetchError ? (
          <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
            <p className="text-sm text-red-600">{fetchError}</p>

            <button
              onClick={() => dispatch(fetchPatients())}
              className="rounded-lg bg-[#23483F] px-4 py-2 text-xs text-white sm:text-sm"
            >
              Try Again
            </button>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
            <div className="mb-3 rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
              <UserRound size={27} />
            </div>

            <h3 className="text-sm font-semibold text-[#23483F]">
              {searchTerm
                ? "No matching patients found"
                : "No patients registered yet"}
            </h3>

            <p className="mt-2 max-w-sm text-xs text-[#84958A] sm:text-sm">
              {searchTerm
                ? "Try searching with another name, patient ID or phone number."
                : "Start by registering your first patient in MediTrack."}
            </p>

            {!searchTerm && (
              <Link
                to="/patients/add"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#23483F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#315C4F] sm:text-sm"
              >
                <UserPlus size={16} />
                Register First Patient
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* RESPONSIVE PATIENT CARDS */}
            <div className="grid min-w-0 grid-cols-1 gap-3 bg-[#F3F6F3] p-3 min-[1100px]:grid-cols-2">
              {filteredPatients.map((patient, index) => (
                <motion.div
                  key={patient._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: index * 0.025,
                  }}
                  className="min-w-0 rounded-xl border border-[#E1E9E2] bg-white p-3 shadow-sm sm:p-4"
                >
                  {/* Patient Identity */}
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCE7DF] text-base font-semibold text-[#23483F]">
                        {patient.name?.charAt(0).toUpperCase() || "P"}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#23483F]">
                          {patient.name}
                        </h3>

                        <p className="mt-0.5 truncate text-[11px] text-[#84958A]">
                          {patient.patientId}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/patients/${patient.patientId}`}
                      title="View patient details"
                      className="shrink-0 rounded-lg p-1.5 text-[#82968A] transition hover:bg-[#EDF3EE] hover:text-[#23483F]"
                    >
                      <ChevronRight size={18} />
                    </Link>
                  </div>

                  {/* Patient Details */}
                  <div className="my-3 grid grid-cols-2 gap-x-2 gap-y-3 rounded-lg bg-[#F7F9F7] p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <Phone size={14} className="shrink-0 text-[#82968A]" />
                      <span className="truncate text-xs text-[#476457]">
                        {patient.phone || "No phone"}
                      </span>
                    </div>

                    <div className="flex min-w-0 items-center gap-2">
                      <VenusAndMars
                        size={14}
                        className="shrink-0 text-[#82968A]"
                      />
                      <span className="truncate text-xs text-[#476457]">
                        {patient.gender || "Not specified"}
                      </span>
                    </div>

                    <div className="col-span-2 flex min-w-0 items-center gap-2">
                      <Droplet size={14} className="shrink-0 text-[#82968A]" />
                      <span className="text-xs text-[#476457]">
                        Blood Group:
                        <span className="ml-1 font-semibold">
                          {patient.bloodGroup || "Unknown"}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <PatientActions patient={patient} />
                </motion.div>
              ))}
            </div>
          </>
        )}

        {/* Footer */}
        {!fetchLoading && !fetchError && patients.length > 0 && (
          <div className="border-t border-[#E8EEE9] px-3 py-3 sm:px-4">
            <p className="text-[11px] text-[#84958A] sm:text-xs">
              Showing {filteredPatients.length} of {patients.length} patients
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Patients;
