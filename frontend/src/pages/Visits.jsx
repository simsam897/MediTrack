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
  IndianRupee,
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

  useEffect(() => {
    dispatch(fetchAllVisits());
  }, [dispatch]);

  // Filter visits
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

  // Refresh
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

  // Patient profile link
  const PatientProfileLink = ({ patient }) => {
    if (!patient?.patientId) {
      return (
        <span className="text-[11px] text-[#A0ADA4]">Patient unavailable</span>
      );
    }

    return (
      <Link
        to={`/patients/${patient.patientId}`}
        className="flex min-w-0 items-center justify-center gap-1.5 rounded-lg border border-[#DCE7DF] px-2 py-2 text-[11px] font-semibold text-[#476457] transition hover:bg-[#EAF0EB]"
      >
        <UserRound size={13} />
        <span>Profile</span>
      </Link>
    );
  };

  // Visit actions
  const VisitActions = ({ visit }) => (
    <div className="grid min-w-0 grid-cols-3 gap-1.5">
      <Link
        to={`/visits/${visit._id}`}
        className="flex min-w-0 items-center justify-center gap-1 rounded-lg bg-[#23483F] px-1.5 py-2 text-[11px] font-semibold text-white transition hover:bg-[#315C50]"
      >
        <Eye size={13} />
        View
      </Link>

      <Link
        to={`/visits/${visit._id}/edit`}
        className="flex min-w-0 items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-1.5 py-2 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100"
      >
        <Pencil size={13} />
        Edit
      </Link>

      <button
        type="button"
        onClick={() => handleDelete(visit._id)}
        disabled={deleteLoading}
        className="flex min-w-0 items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-1.5 py-2 text-[11px] font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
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

  // Individual visit card
  const VisitCard = ({ visit, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.2,
        delay: Math.min(index * 0.02, 0.2),
      }}
      className="flex w-full min-w-0 max-w-full flex-col rounded-xl border border-[#DCE7DF] bg-white p-3 shadow-sm transition hover:border-[#AFC6B5] hover:shadow-md sm:p-3.5"
    >
      {/* Patient details */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="shrink-0 rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
          <UserRound size={17} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-[#23483F]">
            {visit.patient?.name || "Unknown Patient"}
          </h3>

          <p className="mt-0.5 truncate text-[10px] text-[#789084]">
            ID: {visit.patient?.patientId || "N/A"}
          </p>
        </div>

        <span className="shrink-0 rounded-md bg-[#EAF0EB] px-2 py-1 text-[10px] font-semibold text-[#476457]">
          Visit
        </span>
      </div>

      <div className="my-3 border-t border-[#E8EEE9]" />

      {/* Visit date and diagnosis */}
      <div className="grid min-w-0 grid-cols-2 gap-2.5">
        <div className="min-w-0">
          <p className="mb-1.5 text-[10px] font-medium text-[#789084]">
            Visit Date
          </p>

          <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#476457]">
            <CalendarDays size={13} className="shrink-0" />
            <span className="truncate">{formatDate(visit.visitDate)}</span>
          </div>
        </div>

        <div className="min-w-0">
          <p className="mb-1.5 text-[10px] font-medium text-[#789084]">
            Diagnosis
          </p>

          <div className="flex min-w-0 items-start gap-1.5 text-xs font-semibold text-[#23483F]">
            <Stethoscope size={13} className="mt-0.5 shrink-0" />

            <span className="break-words">{visit.diagnosis || "N/A"}</span>
          </div>
        </div>
      </div>

      <div className="my-3 border-t border-[#E8EEE9]" />

      {/* Symptoms */}
      <div className="min-w-0">
        <p className="mb-2 text-[10px] font-medium text-[#789084]">Symptoms</p>

        <div className="flex flex-wrap gap-1.5">
          {visit.symptoms?.length > 0 ? (
            visit.symptoms.map((symptom, i) => (
              <span
                key={i}
                className="max-w-full break-words rounded-full bg-[#EAF0EB] px-2 py-1 text-[10px] text-[#476457]"
              >
                {symptom}
              </span>
            ))
          ) : (
            <span className="text-[10px] text-[#789084]">
              No symptoms recorded
            </span>
          )}
        </div>
      </div>

      {/* Amount */}
      <div className="mt-3 flex min-w-0 items-center justify-between gap-2 rounded-lg bg-[#F0F5F0] px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-[10px] text-[#789084]">Total Charged</p>

          <p className="mt-0.5 truncate text-sm font-bold text-[#23483F]">
            {formatCurrency(visit.totalCharged)}
          </p>
        </div>

        <div className="shrink-0 rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
          <IndianRupee size={15} />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-3 space-y-2">
        <VisitActions visit={visit} />
        <PatientProfileLink patient={visit.patient} />
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-hidden bg-[#F3F6F3] p-3 sm:p-4 md:px-3 md:py-5 lg:px-4 xl:px-5 2xl:p-8">
      <div className="mx-auto w-full min-w-0 max-w-[1250px]">
        {/* Header */}
        <div className="mb-5 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="mb-1 text-[11px] font-medium text-[#789084] sm:text-xs">
              Clinic Management / Visits
            </p>

            <h1 className="text-xl font-bold text-[#23483F] md:text-2xl">
              Patient Visits
            </h1>

            <p className="mt-1 text-xs text-[#789084]">
              Manage and track patient consultations.
            </p>
          </div>

          <Link
            to="/visits/add"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#23483F] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#315C50]"
          >
            <Plus size={16} />
            Create Visit
          </Link>
        </div>

        {/* Total Visits */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 w-full max-w-[220px] rounded-xl border border-[#DCE7DF] bg-white p-3 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#789084]">Total Visits</p>

              <h2 className="mt-1 text-2xl font-bold text-[#23483F]">
                {visits.length}
              </h2>
            </div>

            <div className="rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
              <ClipboardList size={20} />
            </div>
          </div>
        </motion.div>

        {/* Search and Refresh */}
        <div className="mb-4 flex w-full min-w-0 flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#789084]"
            />

            <input
              type="text"
              placeholder="Search patient, ID or diagnosis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-w-0 rounded-lg border border-[#DCE7DF] bg-white py-2.5 pl-10 pr-3 text-xs text-[#23483F] outline-none transition placeholder:text-[#A0ADA4] focus:border-[#789084] focus:ring-2 focus:ring-[#DCE7DF]"
            />
          </div>

          <button
            type="button"
            onClick={refreshVisits}
            disabled={fetchLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#DCE7DF] bg-white px-4 py-2.5 text-xs font-semibold text-[#476457] transition hover:bg-[#EAF0EB] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={fetchLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Visits Section */}
        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#DCE7DF] bg-white shadow-sm">
          {/* Section Header */}
          <div className="border-b border-[#E8EEE9] px-3 py-3 sm:px-4">
            <h2 className="text-sm font-semibold text-[#23483F]">All Visits</h2>

            <p className="mt-0.5 text-[10px] text-[#789084]">
              Showing {filteredVisits.length} of {visits.length} visits
            </p>
          </div>

          {/* Delete Error */}
          {deleteError && (
            <div className="mx-3 mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              {deleteError}
            </div>
          )}

          {/* Loading */}
          {fetchLoading && visits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14">
              <LoaderCircle size={27} className="animate-spin text-[#476457]" />

              <p className="mt-3 text-xs text-[#789084]">Loading visits...</p>
            </div>
          ) : fetchError ? (
            <div className="px-4 py-12 text-center">
              <AlertCircle size={32} className="mx-auto text-red-500" />

              <p className="mt-3 text-sm font-medium text-red-600">
                {fetchError}
              </p>

              <button
                type="button"
                onClick={refreshVisits}
                className="mt-3 text-xs font-semibold text-[#23483F] underline"
              >
                Try again
              </button>
            </div>
          ) : filteredVisits.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <ClipboardList size={34} className="mx-auto text-[#A8BFAE]" />

              <h3 className="mt-3 text-sm font-semibold text-[#23483F]">
                No visits found
              </h3>

              <p className="mt-1 text-xs text-[#789084]">
                {searchTerm
                  ? "Try searching with another keyword."
                  : "There are no patient visits yet."}
              </p>
            </div>
          ) : (
            /* Responsive cards only - no table */
            <div className="mx-auto grid w-full min-w-0 max-w-[1100px] grid-cols-1 gap-3 bg-[#F8FAF8] p-2.5 sm:p-3 min-[1100px]:grid-cols-2 min-[1100px]:gap-3 min-[1100px]:p-3">
              {filteredVisits.map((visit, index) => (
                <VisitCard key={visit._id} visit={visit} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Visits;
