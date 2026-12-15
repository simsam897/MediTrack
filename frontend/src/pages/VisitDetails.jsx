import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";

import {
  ArrowLeft,
  UserRound,
  CalendarDays,
  Phone,
  Activity,
  Stethoscope,
  FileText,
  Pill,
  IndianRupee,
  TrendingUp,
  Receipt,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { fetchVisitById } from "../features/visits/visitSlice";

const formatCurrency = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const VisitDetails = () => {
  const { visitId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { singleVisit, singleVisitLoading, singleVisitError } = useSelector(
    (state) => state.visits,
  );

  useEffect(() => {
    if (visitId) {
      dispatch(fetchVisitById(visitId));
    }
  }, [dispatch, visitId]);

  // Loading state
  if (singleVisitLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F3F6F3]">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-[#23483F]"
          />
          <p className="mt-3 text-sm font-medium text-[#476457]">
            Loading visit details...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (singleVisitError || !singleVisit) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F3F6F3] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#E0E9E2] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertCircle size={28} />
          </div>

          <h2 className="mt-4 text-xl font-bold text-[#23483F]">
            Visit not found
          </h2>

          <p className="mt-2 text-sm text-[#829187]">
            {singleVisitError || "Unable to find this visit."}
          </p>

          <button
            onClick={() => navigate("/visits")}
            className="mt-6 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315D50]"
          >
            Back to Visits
          </button>
        </div>
      </div>
    );
  }

  const {
    patient,
    visitDate,
    symptoms = [],
    diagnosis,
    doctorNotes,
    medicines = [],
    totalActualCost = 0,
    totalCharged = 0,
  } = singleVisit;

  const profit = totalCharged - totalActualCost;

  return (
    <div className="min-h-screen bg-[#F3F6F3] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-7"
        >
          <button
            onClick={() => navigate("/visits")}
            className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#476457] transition hover:text-[#23483F]"
          >
            <ArrowLeft size={18} />
            Back to Visits
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#789184]">
                <Stethoscope size={17} />
                Clinic / Visits / Details
              </div>

              <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
                Visit Details
              </h1>

              <p className="mt-2 text-sm text-[#829187]">
                Complete information about this patient consultation.
              </p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-xl border border-[#DCE7DF] bg-white px-4 py-3 text-sm font-medium text-[#476457] shadow-sm">
              <CalendarDays size={18} />
              {formatDate(visitDate)}
            </div>
          </div>
        </motion.div>

        {/* Patient Information */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl border border-[#E0E9E2] bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#E7F0E9] p-3 text-[#23483F]">
              <UserRound size={21} />
            </div>

            <div>
              <h2 className="font-bold text-[#23483F]">Patient Information</h2>
              <p className="text-xs text-[#829187]">
                Patient associated with this visit.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-[#829187]">Patient Name</p>
              <p className="mt-1 font-semibold text-[#23483F]">
                {patient?.name || "Unknown patient"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#829187]">Patient ID</p>
              <p className="mt-1 font-semibold text-[#23483F]">
                {patient?.patientId || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-[#829187]">Phone Number</p>
              <p className="mt-1 flex items-center gap-2 font-semibold text-[#23483F]">
                <Phone size={15} />
                {patient?.phone || "Not available"}
              </p>
            </div>
          </div>

          {patient?._id && (
            <button
              onClick={() => navigate(`patients/:patientId`)}
              className="mt-6 text-sm font-semibold text-[#476F5B] transition hover:text-[#23483F]"
            >
              View Patient Profile →
            </button>
          )}
        </motion.section>

        {/* Medical Information */}
        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Symptoms */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl border border-[#E0E9E2] bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-[#E7F0E9] p-3 text-[#23483F]">
                <Activity size={21} />
              </div>

              <h2 className="font-bold text-[#23483F]">Symptoms</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {symptoms.length > 0 ? (
                symptoms.map((symptom, index) => (
                  <span
                    key={index}
                    className="rounded-lg border border-[#DCE7DF] bg-[#F3F7F3] px-3 py-2 text-sm font-medium text-[#476457]"
                  >
                    {symptom}
                  </span>
                ))
              ) : (
                <p className="text-sm text-[#829187]">No symptoms recorded.</p>
              )}
            </div>
          </motion.section>

          {/* Diagnosis */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-[#E0E9E2] bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-[#E7F0E9] p-3 text-[#23483F]">
                <Stethoscope size={21} />
              </div>

              <h2 className="font-bold text-[#23483F]">Diagnosis</h2>
            </div>

            <p className="text-base font-semibold text-[#23483F]">
              {diagnosis || "No diagnosis recorded."}
            </p>
          </motion.section>
        </div>

        {/* Doctor Notes */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="mb-6 rounded-2xl border border-[#E0E9E2] bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-[#E7F0E9] p-3 text-[#23483F]">
              <FileText size={21} />
            </div>

            <h2 className="font-bold text-[#23483F]">Doctor Notes</h2>
          </div>

          <p className="whitespace-pre-wrap text-sm leading-7 text-[#64786B]">
            {doctorNotes || "No doctor notes added for this visit."}
          </p>
        </motion.section>

        {/* Medicines */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-6 rounded-2xl border border-[#E0E9E2] bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#E7F0E9] p-3 text-[#23483F]">
              <Pill size={21} />
            </div>

            <div>
              <h2 className="font-bold text-[#23483F]">Prescribed Medicines</h2>
              <p className="text-xs text-[#829187]">
                {medicines.length} medicine(s) recorded
              </p>
            </div>
          </div>

          {medicines.length > 0 ? (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#E4ECE6] text-xs text-[#829187]">
                      <th className="px-4 py-3 font-semibold">Medicine</th>
                      <th className="px-4 py-3 font-semibold">Quantity</th>
                      <th className="px-4 py-3 font-semibold">Actual Price</th>
                      <th className="px-4 py-3 font-semibold">Charged Price</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Total Charged
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {medicines.map((medicine, index) => (
                      <tr
                        key={medicine._id || index}
                        className="border-b border-[#EDF2EE] last:border-0"
                      >
                        <td className="px-4 py-4 text-sm font-semibold text-[#23483F]">
                          {medicine.name}
                        </td>

                        <td className="px-4 py-4 text-sm text-[#64786B]">
                          {medicine.quantity}
                        </td>

                        <td className="px-4 py-4 text-sm text-[#64786B]">
                          {formatCurrency(medicine.actualPrice)}
                        </td>

                        <td className="px-4 py-4 text-sm text-[#64786B]">
                          {formatCurrency(medicine.chargedPrice)}
                        </td>

                        <td className="px-4 py-4 text-right text-sm font-semibold text-[#23483F]">
                          {formatCurrency(
                            medicine.quantity * medicine.chargedPrice,
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Medicine Cards */}
              <div className="space-y-3 md:hidden">
                {medicines.map((medicine, index) => (
                  <div
                    key={medicine._id || index}
                    className="rounded-xl border border-[#E0E9E2] bg-[#FAFCFA] p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="font-semibold text-[#23483F]">
                        {medicine.name}
                      </p>

                      <span className="rounded-lg bg-[#E7F0E9] px-2 py-1 text-xs font-semibold text-[#476457]">
                        Qty: {medicine.quantity}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-[#829187]">Actual Price</p>
                        <p className="mt-1 font-medium text-[#476457]">
                          {formatCurrency(medicine.actualPrice)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#829187]">Charged Price</p>
                        <p className="mt-1 font-medium text-[#476457]">
                          {formatCurrency(medicine.chargedPrice)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 border-t border-[#E4ECE6] pt-3 text-right">
                      <p className="text-xs text-[#829187]">Total Charged</p>
                      <p className="font-bold text-[#23483F]">
                        {formatCurrency(
                          medicine.quantity * medicine.chargedPrice,
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="rounded-xl bg-[#F3F7F3] p-5 text-sm text-[#829187]">
              No medicines were recorded for this visit.
            </p>
          )}
        </motion.section>

        {/* Financial Summary */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl bg-[#23483F] p-5 shadow-sm sm:p-7"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-white/10 p-3 text-[#DCE7DF]">
              <Receipt size={21} />
            </div>

            <div>
              <h2 className="font-bold text-white">Financial Summary</h2>
              <p className="text-xs text-[#C1D3C7]">
                Medicine cost breakdown for this visit.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-[#C1D3C7]">Actual Cost</p>
              <p className="mt-2 text-xl font-bold text-white">
                {formatCurrency(totalActualCost)}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs text-[#C1D3C7]">Total Charged</p>
              <p className="mt-2 text-xl font-bold text-white">
                {formatCurrency(totalCharged)}
              </p>
            </div>

            <div className="rounded-xl border border-[#A8BFAE]/30 bg-[#A8BFAE]/10 p-4">
              <p className="flex items-center gap-2 text-xs text-[#DCE7DF]">
                <TrendingUp size={15} />
                Difference
              </p>
              <p className="mt-2 text-xl font-bold text-[#C9E1D0]">
                {formatCurrency(profit)}
              </p>
            </div>
          </div>
        </motion.section>

        {/* Bottom Navigation */}
        <div className="flex justify-end py-6">
          <button
            onClick={() => navigate("/visits")}
            className="flex items-center gap-2 rounded-xl border border-[#D2DFD5] bg-white px-5 py-3 text-sm font-semibold text-[#476457] transition hover:bg-[#EDF3EE]"
          >
            <ArrowLeft size={17} />
            Back to Visits
          </button>
        </div>
      </div>
    </div>
  );
};

export default VisitDetails;
