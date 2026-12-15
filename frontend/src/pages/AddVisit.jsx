import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { createVisit } from "../features/visits/visitSlice";
import { fetchPatients } from "../features/patients/patientSlice";
import { motion } from "motion/react";

import {
  ArrowLeft,
  CalendarDays,
  UserRound,
  Stethoscope,
  ClipboardList,
  FileText,
  Pill,
  Plus,
  Trash2,
  IndianRupee,
  TrendingUp,
  Save,
  Activity,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
const initialMedicine = {
  name: "",
  quantity: 1,
  actualPrice: "",
  chargedPrice: "",
};

const AddVisit = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { patients, fetchLoading } = useSelector((state) => state.patients);

  const [formData, setFormData] = useState({
    patient: "",
    visitDate: new Date().toISOString().split("T")[0],
    symptoms: "",
    diagnosis: "",
    doctorNotes: "",
    medicines: [{ ...initialMedicine }],
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (patients.length === 0) {
      dispatch(fetchPatients());
    }
  }, [dispatch, patients.length]);

  const addMedicine = () => {
    setFormData((prev) => ({
      ...prev,
      medicines: [...prev.medicines, { ...initialMedicine }],
    }));
  };

  const removeMedicine = (index) => {
    setFormData((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index),
    }));
  };

  const handleMedicineChange = (index, e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      medicines: prev.medicines.map((medicine, i) =>
        i === index ? { ...medicine, [name]: value } : medicine,
      ),
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const totals = useMemo(() => {
    return formData.medicines.reduce(
      (acc, medicine) => {
        const quantity = Number(medicine.quantity) || 0;
        const actualPrice = Number(medicine.actualPrice) || 0;
        const chargedPrice = Number(medicine.chargedPrice) || 0;

        acc.actualCost += quantity * actualPrice;
        acc.chargedAmount += quantity * chargedPrice;

        return acc;
      },
      { actualCost: 0, chargedAmount: 0 },
    );
  }, [formData.medicines]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.patient) {
      setError("Please select a patient.");
      return;
    }

    if (!formData.symptoms.trim()) {
      setError("Please enter at least one symptom.");
      return;
    }

    if (!formData.diagnosis.trim()) {
      setError("Please enter the diagnosis.");
      return;
    }

    const hasInvalidMedicine = formData.medicines.some(
      (medicine) =>
        !medicine.name.trim() ||
        !Number.isInteger(Number(medicine.quantity)) ||
        Number(medicine.quantity) < 1 ||
        medicine.actualPrice === "" ||
        medicine.chargedPrice === "" ||
        !Number.isFinite(Number(medicine.actualPrice)) ||
        !Number.isFinite(Number(medicine.chargedPrice)) ||
        Number(medicine.actualPrice) < 0 ||
        Number(medicine.chargedPrice) < 0,
    );

    if (hasInvalidMedicine) {
      setError("Please enter valid details for every medicine.");
      return;
    }

    const visitData = {
      patient: formData.patient,
      visitDate: formData.visitDate,
      symptoms: formData.symptoms
        .split(",")
        .map((symptom) => symptom.trim())
        .filter(Boolean),
      diagnosis: formData.diagnosis.trim(),
      doctorNotes: formData.doctorNotes.trim(),
      medicines: formData.medicines.map((medicine) => ({
        name: medicine.name.trim(),
        quantity: Number(medicine.quantity),
        actualPrice: Number(medicine.actualPrice),
        chargedPrice: Number(medicine.chargedPrice),
      })),
    };

    try {
      setSubmitting(true);
      await dispatch(createVisit(visitData)).unwrap();
      navigate("/visits");
    } catch (error) {
      setError(
        typeof error === "string"
          ? error
          : "Unable to create visit. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const profit = totals.chargedAmount - totals.actualCost;

  return (
    <div className="min-h-screen bg-[#F3F6F3] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            type="button"
            onClick={() => navigate("/visits")}
            className="mb-5 flex items-center gap-2 text-sm font-medium text-[#476457] transition hover:text-[#23483F]"
          >
            <ArrowLeft size={18} />
            Back to visits
          </button>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
                  <Stethoscope size={21} />
                </span>
                <span className="text-sm font-semibold text-[#476457]">
                  Clinic Management
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-[#23483F] sm:text-3xl">
                Create New Visit
              </h1>

              <p className="mt-2 text-sm text-[#718477]">
                Register a patient visit and record diagnosis, medicines and
                charges.
              </p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-xl border border-[#DCE7DF] bg-white px-4 py-3 text-sm text-[#476457] shadow-sm">
              <CalendarDays size={18} />
              <span>
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Information */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-2xl border border-[#E0E9E2] bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#E7F0E9] p-3 text-[#23483F]">
                <UserRound size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#23483F]">
                  Patient Information
                </h2>
                <p className="text-xs text-[#829187]">
                  Select the patient and visit date.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Patient Dropdown */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#476457]">
                  Select Patient <span className="text-red-500">*</span>
                </label>

                <select
                  name="patient"
                  value={formData.patient}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm text-[#23483F] outline-none transition focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                >
                  <option value="">
                    {fetchLoading ? "Loading patients..." : "Choose a patient"}
                  </option>

                  {patients.map((patient) => (
                    <option key={patient._id} value={patient._id}>
                      {patient.name} - {patient.patientId}
                    </option>
                  ))}
                </select>

                {!fetchLoading && patients.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No patients found. Register a patient first.
                  </p>
                )}
              </div>

              {/* Visit Date */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#476457]">
                  Visit Date <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#789184]"
                  />

                  <input
                    type="date"
                    name="visitDate"
                    value={formData.visitDate}
                    onChange={handleChange}
                    max={new Date().toISOString().split("T")[0]}
                    required
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] py-3 pl-11 pr-4 text-sm text-[#23483F] outline-none transition focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                  />
                </div>
              </div>
            </div>
          </motion.section>

          {/* Medical Information */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="rounded-2xl border border-[#E0E9E2] bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-[#E7F0E9] p-3 text-[#23483F]">
                <ClipboardList size={21} />
              </div>

              <div>
                <h2 className="font-bold text-[#23483F]">
                  Medical Information
                </h2>
                <p className="text-xs text-[#829187]">
                  Record symptoms, diagnosis and doctor notes.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {/* Symptoms */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#476457]">
                  Symptoms <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <Activity
                    size={18}
                    className="absolute left-4 top-4 text-[#789184]"
                  />

                  <textarea
                    name="symptoms"
                    value={formData.symptoms}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Example: Fever, headache, cough..."
                    required
                    className="w-full resize-none rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 pl-11 text-sm text-[#23483F] outline-none transition placeholder:text-[#A5B2A9] focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                  />
                </div>

                <p className="mt-1 text-xs text-[#829187]">
                  Separate multiple symptoms using commas.
                </p>
              </div>

              {/* Diagnosis */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#476457]">
                  Diagnosis <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <Stethoscope
                    size={18}
                    className="absolute left-4 top-3.5 text-[#789184]"
                  />

                  <input
                    type="text"
                    name="diagnosis"
                    value={formData.diagnosis}
                    onChange={handleChange}
                    placeholder="Enter diagnosis"
                    required
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] py-3 pl-11 pr-4 text-sm text-[#23483F] outline-none transition placeholder:text-[#A5B2A9] focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                  />
                </div>
              </div>

              {/* Doctor Notes */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#476457]">
                  Doctor Notes
                  <span className="ml-2 text-xs font-normal text-[#9AA89F]">
                    (Optional)
                  </span>
                </label>

                <div className="relative">
                  <FileText
                    size={18}
                    className="absolute left-4 top-4 text-[#789184]"
                  />

                  <textarea
                    name="doctorNotes"
                    value={formData.doctorNotes}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Add treatment instructions, observations or recommendations..."
                    className="w-full resize-none rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 pl-11 text-sm text-[#23483F] outline-none transition placeholder:text-[#A5B2A9] focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                  />
                </div>
              </div>
            </div>
          </motion.section>

          {/* Medicines */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="rounded-2xl border border-[#E0E9E2] bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[#E7F0E9] p-3 text-[#23483F]">
                  <Pill size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-[#23483F]">
                    Prescribed Medicines
                  </h2>
                  <p className="text-xs text-[#829187]">
                    Add medicines and their actual and charged prices.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={addMedicine}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315D50] active:scale-95"
              >
                <Plus size={17} />
                Add Medicine
              </button>
            </div>

            <div className="space-y-4">
              {formData.medicines.map((medicine, index) => (
                <motion.div
                  key={index}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-[#E2EBE4] bg-[#FAFCFA] p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#DCE7DF] text-xs font-bold text-[#23483F]">
                        {index + 1}
                      </span>

                      <h3 className="text-sm font-bold text-[#23483F]">
                        Medicine {index + 1}
                      </h3>
                    </div>

                    {formData.medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedicine(index)}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Medicine Name */}
                    <div className="sm:col-span-2 lg:col-span-1">
                      <label className="mb-2 block text-xs font-semibold text-[#476457]">
                        Medicine Name
                      </label>

                      <input
                        type="text"
                        name="name"
                        value={medicine.name}
                        onChange={(e) => handleMedicineChange(index, e)}
                        placeholder="e.g. Paracetamol"
                        className="w-full rounded-lg border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm text-[#23483F] outline-none transition focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                      />
                    </div>

                    {/* Quantity */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-[#476457]">
                        Quantity
                      </label>

                      <input
                        type="number"
                        name="quantity"
                        min="1"
                        step="1"
                        value={medicine.quantity}
                        onChange={(e) => handleMedicineChange(index, e)}
                        className="w-full rounded-lg border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm text-[#23483F] outline-none transition focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                      />
                    </div>

                    {/* Actual Price */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-[#476457]">
                        Actual Price (₹)
                      </label>

                      <input
                        type="number"
                        name="actualPrice"
                        min="0"
                        step="0.01"
                        value={medicine.actualPrice}
                        onChange={(e) => handleMedicineChange(index, e)}
                        placeholder="0.00"
                        className="w-full rounded-lg border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm text-[#23483F] outline-none transition focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                      />
                    </div>

                    {/* Charged Price */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-[#476457]">
                        Charged Price (₹)
                      </label>

                      <input
                        type="number"
                        name="chargedPrice"
                        min="0"
                        step="0.01"
                        value={medicine.chargedPrice}
                        onChange={(e) => handleMedicineChange(index, e)}
                        placeholder="0.00"
                        className="w-full rounded-lg border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm text-[#23483F] outline-none transition focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-[#E4ECE6] pt-3 text-xs text-[#718477]">
                    <span>
                      Actual total:{" "}
                      <strong className="text-[#23483F]">
                        {formatCurrency(
                          Number(medicine.quantity) *
                            Number(medicine.actualPrice || 0),
                        )}
                      </strong>
                    </span>

                    <span>
                      Charged total:{" "}
                      <strong className="text-[#23483F]">
                        {formatCurrency(
                          Number(medicine.quantity) *
                            Number(medicine.chargedPrice || 0),
                        )}
                      </strong>
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Financial Summary */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.15 }}
            className="rounded-2xl border border-[#DCE7DF] bg-[#23483F] p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-3 text-[#DCE7DF]">
                <IndianRupee size={21} />
              </div>

              <div>
                <h2 className="font-bold text-white">
                  Visit Financial Summary
                </h2>
                <p className="text-xs text-[#C1D3C7]">
                  Automatically calculated from medicine details.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-medium text-[#C1D3C7]">
                  Total Actual Cost
                </p>

                <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                  {formatCurrency(totals.actualCost)}
                </p>

                <p className="mt-1 text-xs text-[#B7CABE]">
                  Your medicine expense
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-medium text-[#C1D3C7]">
                  Total Charged
                </p>

                <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                  {formatCurrency(totals.chargedAmount)}
                </p>

                <p className="mt-1 text-xs text-[#B7CABE]">
                  Amount charged to patient
                </p>
              </div>

              <div className="rounded-xl border border-[#A8BFAE]/30 bg-[#A8BFAE]/10 p-4">
                <p className="flex items-center gap-2 text-xs font-medium text-[#DCE7DF]">
                  <TrendingUp size={15} />
                  Medicine Difference
                </p>

                <p className="mt-2 text-xl font-bold text-[#C9E1D0] sm:text-2xl">
                  {formatCurrency(profit)}
                </p>

                <p className="mt-1 text-xs text-[#C1D3C7]">
                  Charged amount - actual cost
                </p>
              </div>
            </div>
          </motion.section>

          {/* Form Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="flex flex-col-reverse gap-3 pb-6 sm:flex-row sm:justify-end"
          >
            <button
              type="button"
              onClick={() => navigate("/visits")}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#D2DFD5] bg-white px-6 py-3 text-sm font-semibold text-[#476457] transition hover:bg-[#EDF3EE]"
            >
              <ArrowLeft size={17} />
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || fetchLoading || patients.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#315D50] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Creating Visit...
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  Create Visit
                  <Save size={16} />
                </>
              )}
            </button>
          </motion.div>
        </form>
      </div>
    </div>
  );
};

export default AddVisit;
