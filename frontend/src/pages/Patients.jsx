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
    const search = searchTerm.toLowerCase();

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

  // Reusable patient actions
  const PatientActions = ({ patient }) => (
    <div className="flex items-center gap-2">
      <Link
        to={`/patients/${patient.patientId}`}
        title="View patient"
        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#DCE6DE] px-3 py-2.5 text-xs font-semibold text-[#476457] transition hover:bg-[#DCE7DF]"
      >
        <Eye size={15} />
        View
      </Link>

      <Link
        to={`/patients/${patient.patientId}/edit`}
        title="Edit patient"
        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
      >
        <Pencil size={14} />
        Edit
      </Link>

      <button
        onClick={() => handleDelete(patient.patientId, patient.name)}
        disabled={deleteLoading}
        title="Delete patient"
        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {deleteLoading ? (
          <LoaderCircle size={14} className="animate-spin" />
        ) : (
          <Trash2 size={14} />
        )}
        Delete
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
            Patients
          </h1>

          <p className="mt-1 text-sm text-[#718579]">
            Manage and view your clinic's registered patients.
          </p>
        </div>

        <Link
          to="/patients/add"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315C4F] sm:w-auto"
        >
          <UserPlus size={18} />
          Register Patient
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-[#E1E9E2] bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-[#84958A] sm:text-sm">
                Total Patients
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#23483F] sm:text-3xl">
                {patients.length}
              </h2>
            </div>

            <div className="rounded-xl bg-[#DCE7DF] p-2.5 text-[#23483F] sm:p-3">
              <Users size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E1E9E2] bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-[#84958A] sm:text-sm">
                Search Results
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#23483F] sm:text-3xl">
                {filteredPatients.length}
              </h2>
            </div>

            <div className="rounded-xl bg-[#DCE7DF] p-2.5 text-[#23483F] sm:p-3">
              <Search size={21} />
            </div>
          </div>
        </div>
      </div>

      {/* Patient List */}
      <div className="overflow-hidden rounded-2xl border border-[#E1E9E2] bg-white shadow-sm">
        {/* Search Header */}
        <div className="flex flex-col gap-4 border-b border-[#E8EEE9] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-[#23483F]">All Patients</h2>

            <p className="mt-1 text-xs text-[#84958A]">
              View and manage registered patient records.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex min-w-0 items-center rounded-xl border border-[#DCE6DE] px-3 focus-within:border-[#648875] sm:min-w-[280px]">
              <Search size={17} className="shrink-0 text-[#82968A]" />

              <input
                type="text"
                placeholder="Search name, ID or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-[#23483F] outline-none placeholder:text-[#A2B0A6]"
              />
            </div>

            <button
              onClick={() => dispatch(fetchPatients())}
              disabled={fetchLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE6DE] px-4 py-2.5 text-sm font-medium text-[#476457] transition hover:bg-[#F3F6F3] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={fetchLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Delete Error */}
        {deleteError && (
          <div className="mx-4 mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-5">
            {deleteError}
          </div>
        )}

        {/* Loading */}
        {fetchLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <LoaderCircle size={30} className="animate-spin text-[#476457]" />
            <p className="text-sm text-[#84958A]">Loading patients...</p>
          </div>
        ) : fetchError ? (
          <div className="flex flex-col items-center gap-3 py-16">
            <p className="text-sm text-red-600">{fetchError}</p>

            <button
              onClick={() => dispatch(fetchPatients())}
              className="rounded-lg bg-[#23483F] px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-2xl bg-[#DCE7DF] p-4 text-[#23483F]">
              <UserRound size={30} />
            </div>

            <h3 className="font-semibold text-[#23483F]">
              {searchTerm
                ? "No matching patients found"
                : "No patients registered yet"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[#84958A]">
              {searchTerm
                ? "Try searching with another name, patient ID or phone number."
                : "Start by registering your first patient in MediTrack."}
            </p>

            {!searchTerm && (
              <Link
                to="/patients/add"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#315C4F]"
              >
                <UserPlus size={17} />
                Register First Patient
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* MOBILE PATIENT CARDS */}
            <div className="space-y-3 bg-[#F3F6F3] p-3 md:hidden">
              {filteredPatients.map((patient, index) => (
                <motion.div
                  key={patient._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: index * 0.04,
                  }}
                  className="rounded-2xl border border-[#E1E9E2] bg-white p-4 shadow-sm"
                >
                  {/* Patient Identity */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DCE7DF] text-lg font-semibold text-[#23483F]">
                        {patient.name?.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-[#23483F]">
                          {patient.name}
                        </h3>

                        <p className="mt-1 truncate text-xs text-[#84958A]">
                          {patient.patientId}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      size={19}
                      className="mt-2 shrink-0 text-[#A0ADA4]"
                    />
                  </div>

                  {/* Patient Details */}
                  <div className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F7F9F7] p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <Phone size={15} className="shrink-0 text-[#82968A]" />
                      <span className="truncate text-xs text-[#476457]">
                        {patient.phone || "No phone"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <VenusAndMars
                        size={15}
                        className="shrink-0 text-[#82968A]"
                      />
                      <span className="text-xs text-[#476457]">
                        {patient.gender || "Not specified"}
                      </span>
                    </div>

                    <div className="col-span-2 flex items-center gap-2">
                      <Droplet size={15} className="shrink-0 text-[#82968A]" />
                      <span className="text-xs text-[#476457]">
                        Blood Group:
                        <span className="ml-1 font-semibold">
                          {patient.bloodGroup || "Unknown"}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Patient Actions */}
                  <PatientActions patient={patient} />
                </motion.div>
              ))}
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#F8FAF8]">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-[#718579]">
                    <th className="px-6 py-4">Patient</th>
                    <th className="px-6 py-4">Patient ID</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">Gender</th>
                    <th className="px-6 py-4">Blood Group</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E8EEE9]">
                  {filteredPatients.map((patient, index) => (
                    <motion.tr
                      key={patient._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: index * 0.03,
                      }}
                      className="transition hover:bg-[#F8FAF8]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCE7DF] font-semibold text-[#23483F]">
                            {patient.name?.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-[#23483F]">
                              {patient.name}
                            </p>
                            <p className="text-xs text-[#84958A]">
                              {patient.email || "No email provided"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-[#476457]">
                        {patient.patientId}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-[#476457]">
                          <Phone size={14} />
                          {patient.phone}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-[#476457]">
                        {patient.gender}
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-[#EDF3EE] px-3 py-1.5 text-xs font-semibold text-[#476457]">
                          {patient.bloodGroup || "Unknown"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <PatientActions patient={patient} />
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Footer */}
        {!fetchLoading && !fetchError && patients.length > 0 && (
          <div className="border-t border-[#E8EEE9] px-5 py-4">
            <p className="text-xs text-[#84958A]">
              Showing {filteredPatients.length} of {patients.length} patients
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Patients;
