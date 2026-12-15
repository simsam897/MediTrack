import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

import {
  Search,
  ClipboardList,
  Plus,
  RefreshCw,
  CalendarDays,
  UserRound,
  Eye,
  LoaderCircle,
  Stethoscope,
  AlertCircle,
  Pencil,
  Trash2,
} from "lucide-react";

import { fetchAllVisits, deleteVisit } from "../features/visits/visitSlice";

function Visits() {
  const dispatch = useDispatch();

  const {
    visits = [],
    fetchLoading,
    fetchError,
    deleteLoading,
    deleteError,
  } = useSelector((state) => state.visits);

  const [searchTerm, setSearchTerm] = useState("");

  // Fetch visits when page loads
  useEffect(() => {
    dispatch(fetchAllVisits());
  }, [dispatch]);

  // Search visits by patient name, patient ID or diagnosis
  const filteredVisits = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return visits.filter((visit) => {
      return (
        visit.patient?.name?.toLowerCase().includes(search) ||
        visit.patient?.patientId?.toLowerCase().includes(search) ||
        visit.diagnosis?.toLowerCase().includes(search)
      );
    });
  }, [visits, searchTerm]);

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // Refresh visits
  const refreshVisits = () => {
    dispatch(fetchAllVisits());
  };

  // Delete visit
  const handleDelete = async (visitId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this visit? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      await dispatch(deleteVisit(visitId)).unwrap();
    } catch (error) {
      console.error("Failed to delete visit:", error);
    }
  };

  // Reusable Patient Profile Link
  const PatientProfileLink = ({ patient }) => {
    if (!patient?.patientId) {
      return (
        <span className="text-xs text-[#A0ADA4]">Patient unavailable</span>
      );
    }

    return (
      <Link
        to={`/patients/${patient.patientId}`}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE7DF] px-3 py-2.5 text-xs font-semibold text-[#476457] transition hover:bg-[#EAF0EB]"
      >
        <UserRound size={15} />
        Patient Profile
      </Link>
    );
  };

  // Reusable Visit Actions
  const VisitActions = ({ visit }) => (
    <div className="grid grid-cols-3 gap-2">
      {/* View */}
      <Link
        to={`/visits/${visit._id}`}
        title="View visit details"
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#23483F] px-2 py-2.5 text-xs font-semibold text-white transition hover:bg-[#315C50]"
      >
        <Eye size={14} />
        View
      </Link>

      {/* Edit */}
      <Link
        to={`/visits/${visit._id}/edit`}
        title="Edit visit"
        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2 py-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
      >
        <Pencil size={14} />
        Edit
      </Link>

      {/* Delete */}
      <button
        onClick={() => handleDelete(visit._id)}
        disabled={deleteLoading}
        title="Delete visit"
        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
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
    <div className="min-h-screen bg-[#F3F6F3] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-[#789084]">
            Clinic Management / Visits
          </p>

          <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
            Patient Visits
          </h1>

          <p className="mt-1 text-sm text-[#789084]">
            Manage and track all patient consultations.
          </p>
        </div>

        <Link
          to="/visits/add"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315C50] sm:w-auto"
        >
          <Plus size={18} />
          Create Visit
        </Link>
      </div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm sm:max-w-xs"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#789084]">Total Visits</p>

            <h2 className="mt-2 text-3xl font-bold text-[#23483F]">
              {visits.length}
            </h2>
          </div>

          <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
            <ClipboardList size={25} />
          </div>
        </div>
      </motion.div>

      {/* Search and Refresh */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789084]"
          />

          <input
            type="text"
            placeholder="Search patient, patient ID or diagnosis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-[#DCE7DF] bg-white py-3 pl-11 pr-4 text-sm text-[#23483F] outline-none transition focus:border-[#789084] focus:ring-2 focus:ring-[#DCE7DF]"
          />
        </div>

        <button
          onClick={refreshVisits}
          disabled={fetchLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE7DF] bg-white px-5 py-3 text-sm font-semibold text-[#476457] transition hover:bg-[#EAF0EB] disabled:opacity-60"
        >
          <RefreshCw size={17} className={fetchLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Visits Container */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE7DF] bg-white shadow-sm">
        {/* Header */}
        <div className="border-b border-[#E8EEE9] px-5 py-4">
          <h2 className="font-semibold text-[#23483F]">All Visits</h2>

          <p className="mt-1 text-xs text-[#789084]">
            Showing {filteredVisits.length} of {visits.length} visits
          </p>
        </div>

        {/* Delete Error */}
        {deleteError && (
          <div className="mx-4 mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-5">
            {deleteError}
          </div>
        )}

        {/* Loading */}
        {fetchLoading && visits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <LoaderCircle size={30} className="animate-spin text-[#476457]" />

            <p className="mt-3 text-sm text-[#789084]">Loading visits...</p>
          </div>
        ) : fetchError ? (
          <div className="px-5 py-12 text-center">
            <AlertCircle size={35} className="mx-auto text-red-500" />

            <p className="mt-3 font-medium text-red-600">{fetchError}</p>

            <button
              onClick={refreshVisits}
              className="mt-3 text-sm font-semibold text-[#23483F] underline"
            >
              Try again
            </button>
          </div>
        ) : filteredVisits.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <ClipboardList size={36} className="mx-auto text-[#A8BFAE]" />

            <h3 className="mt-3 font-semibold text-[#23483F]">
              No visits found
            </h3>

            <p className="mt-1 text-sm text-[#789084]">
              {searchTerm
                ? "Try searching with another keyword."
                : "There are no patient visits yet."}
            </p>
          </div>
        ) : (
          <>
            {/* MOBILE VISIT CARDS */}
            <div className="grid grid-cols-1 gap-4 bg-[#F8FAF8] p-3 md:hidden">
              {filteredVisits.map((visit, index) => (
                <motion.div
                  key={visit._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="rounded-xl border border-[#E1EAE3] bg-white p-4 shadow-sm"
                >
                  {/* Patient */}
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-[#DCE7DF] p-2 text-[#23483F]">
                      <UserRound size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-[#23483F]">
                        {visit.patient?.name || "Unknown"}
                      </h3>

                      <p className="mt-1 text-xs text-[#789084]">
                        {visit.patient?.patientId || "N/A"}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-lg bg-[#EAF0EB] px-2 py-1 text-xs font-medium text-[#476457]">
                      {formatDate(visit.visitDate)}
                    </span>
                  </div>

                  <div className="my-4 border-t border-[#E8EEE9]" />

                  {/* Diagnosis */}
                  <div className="mb-3">
                    <p className="mb-1 text-xs text-[#789084]">Diagnosis</p>

                    <div className="flex items-center gap-2 text-sm font-semibold text-[#23483F]">
                      <Stethoscope size={16} />
                      {visit.diagnosis || "N/A"}
                    </div>
                  </div>

                  {/* Symptoms */}
                  <div className="mb-3">
                    <p className="mb-2 text-xs text-[#789084]">Symptoms</p>

                    <div className="flex flex-wrap gap-1.5">
                      {visit.symptoms?.length > 0 ? (
                        visit.symptoms.map((symptom, i) => (
                          <span
                            key={i}
                            className="rounded-full bg-[#EAF0EB] px-2.5 py-1 text-xs text-[#476457]"
                          >
                            {symptom}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#789084]">
                          No symptoms recorded
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="flex items-center justify-between rounded-lg bg-[#EAF0EB] p-3">
                    <span className="text-sm text-[#476457]">
                      Total Charged
                    </span>

                    <span className="font-bold text-[#23483F]">
                      {formatCurrency(visit.totalCharged)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 space-y-2">
                    <VisitActions visit={visit} />

                    <PatientProfileLink patient={visit.patient} />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* DESKTOP TABLE */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-[#F3F6F3]">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-[#789084]">
                    <th className="px-5 py-4">Patient</th>
                    <th className="px-5 py-4">Visit Date</th>
                    <th className="px-5 py-4">Diagnosis</th>
                    <th className="px-5 py-4">Symptoms</th>
                    <th className="px-5 py-4">Total Charged</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E8EEE9]">
                  {filteredVisits.map((visit, index) => (
                    <motion.tr
                      key={visit._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                      className="transition hover:bg-[#F8FAF8]"
                    >
                      {/* Patient */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-full bg-[#DCE7DF] p-2 text-[#23483F]">
                            <UserRound size={18} />
                          </div>

                          <div>
                            <p className="font-semibold text-[#23483F]">
                              {visit.patient?.name || "Unknown"}
                            </p>

                            <p className="mt-1 text-xs text-[#789084]">
                              {visit.patient?.patientId || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Visit Date */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-[#476457]">
                          <CalendarDays size={16} />
                          {formatDate(visit.visitDate)}
                        </div>
                      </td>

                      {/* Diagnosis */}
                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-[#23483F]">
                          {visit.diagnosis || "N/A"}
                        </span>
                      </td>

                      {/* Symptoms */}
                      <td className="px-5 py-4">
                        <div className="flex max-w-[180px] flex-wrap gap-1">
                          {visit.symptoms?.slice(0, 2).map((symptom, i) => (
                            <span
                              key={i}
                              className="rounded-full bg-[#EAF0EB] px-2 py-1 text-xs text-[#476457]"
                            >
                              {symptom}
                            </span>
                          ))}

                          {visit.symptoms?.length > 2 && (
                            <span className="text-xs text-[#789084]">
                              +{visit.symptoms.length - 2} more
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Total Charged */}
                      <td className="px-5 py-4">
                        <div className="font-semibold text-[#23483F]">
                          {formatCurrency(visit.totalCharged)}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            to={`/visits/${visit._id}`}
                            title="View visit details"
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#23483F] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#315C50]"
                          >
                            <Eye size={14} />
                            Details
                          </Link>

                          <Link
                            to={`/visits/${visit._id}/edit`}
                            title="Edit visit"
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            <Pencil size={14} />
                            Edit
                          </Link>

                          <PatientProfileLink patient={visit.patient} />

                          <button
                            onClick={() => handleDelete(visit._id)}
                            disabled={deleteLoading}
                            title="Delete visit"
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                          >
                            {deleteLoading ? (
                              <LoaderCircle
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={14} />
                            )}
                            Delete
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Visits;
