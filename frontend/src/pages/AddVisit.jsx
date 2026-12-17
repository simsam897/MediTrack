import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";

import { createVisit } from "../features/visits/visitSlice";
import {
  fetchPatients,
  createPatient,
} from "../features/patients/PatientSlice";

import {
  ArrowLeft,
  CalendarDays,
  UserRound,
  UserPlus,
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
  X,
} from "lucide-react";

const initialMedicine = {
  name: "",
  quantity: 1,
  actualPrice: "",
  chargedPrice: "",
};

const initialPatient = {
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

// Extract patient from common API response formats.
const getCreatedPatient = (response) => {
  return (
    response?.data?.patient ||
    response?.data?.data?.patient ||
    response?.data?.data ||
    response?.patient ||
    response?.data ||
    response
  );
};

const AddVisit = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [patientSuccess, setPatientSuccess] = useState("");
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

  // Patient modal state
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [patientForm, setPatientForm] = useState({ ...initialPatient });
  const [patientError, setPatientError] = useState("");
  const [creatingPatient, setCreatingPatient] = useState(false);

  useEffect(() => {
    if (patients.length === 0) {
      dispatch(fetchPatients());
    }
  }, [dispatch, patients.length]);

  // VISIT FORM HANDLERS

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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

  // PATIENT FORM HANDLERS

  const handlePatientChange = (e) => {
    const { name, value } = e.target;

    setPatientForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const closePatientModal = () => {
    if (creatingPatient) return;

    setShowPatientModal(false);
    setPatientError("");
  };

  const handlePatientSubmit = async (e) => {
    e.preventDefault();

    setPatientError("");
    setPatientSuccess("");

    try {
      setCreatingPatient(true);

      // 1. Create patient
      const response = await dispatch(createPatient(patientForm)).unwrap();

      // 2. Extract patient from API response
      const newPatient = response?.data;

      if (!newPatient?._id) {
        throw new Error("Patient ID not received from server.");
      }

      // 3. Refresh patient list
      await dispatch(fetchPatients()).unwrap();

      // 4. Automatically select newly created patient
      setFormData((prev) => ({
        ...prev,
        patient: newPatient._id,
      }));

      // 5. Show success notification
      setPatientSuccess("Patient registered successfully!");

      // 6. Reset patient form
      setPatientForm({ ...initialPatient });

      // 7. Close modal after 1.5 seconds
      setTimeout(() => {
        setShowPatientModal(false);
        setPatientSuccess("");
      }, 1500);
    } catch (error) {
      console.error("Patient registration error:", error);

      setPatientError(
        typeof error === "string"
          ? error
          : error.message || "Failed to register patient.",
      );
    } finally {
      setCreatingPatient(false);
    }
  };

  // FINANCIAL CALCULATIONS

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

  const profit = totals.chargedAmount - totals.actualCost;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // CREATE VISIT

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

  return (
    <div className="min-h-screen bg-[#F3F6F3] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}

        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            type="button"
            onClick={() => navigate("/visits")}
            className="mb-5 flex items-center gap-2 text-sm font-medium text-[#476457] hover:text-[#23483F]"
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

              <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
                Create New Visit
              </h1>

              <p className="mt-2 text-sm text-[#718477]">
                Register a patient visit and record diagnosis, medicines and
                charges.
              </p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-xl border border-[#DCE7DF] bg-white px-4 py-3 text-sm text-[#476457] shadow-sm">
              <CalendarDays size={18} />
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </div>
          </div>
        </motion.div>

        {/* GENERAL ERROR */}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} />
            <p>{error}</p>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* PATIENT INFORMATION */}

          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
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
                  Select an existing patient or register a new patient.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* PATIENT DROPDOWN */}

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-[#476457]">
                    Select Patient <span className="text-red-500">*</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setPatientError("");
                      setShowPatientModal(true);
                    }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#315D50] hover:text-[#23483F]"
                  >
                    <UserPlus size={16} />
                    Register New Patient
                  </button>
                </div>

                <select
                  name="patient"
                  value={formData.patient}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm text-[#23483F] outline-none focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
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
                    No patients found. Register your first patient.
                  </p>
                )}
              </div>

              {/* VISIT DATE */}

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
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] py-3 pl-11 pr-4 text-sm text-[#23483F] outline-none focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                  />
                </div>
              </div>
            </div>
          </motion.section>

          {/* MEDICAL INFORMATION */}

          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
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
              {/* SYMPTOMS */}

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
                    className="w-full resize-none rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 pl-11 text-sm text-[#23483F] outline-none focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                  />
                </div>

                <p className="mt-1 text-xs text-[#829187]">
                  Separate multiple symptoms using commas.
                </p>
              </div>

              {/* DIAGNOSIS */}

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
                    className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] py-3 pl-11 pr-4 text-sm text-[#23483F] outline-none focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                  />
                </div>
              </div>

              {/* DOCTOR NOTES */}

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
                    className="w-full resize-none rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 pl-11 text-sm text-[#23483F] outline-none focus:border-[#789C85] focus:ring-2 focus:ring-[#DCE7DF]"
                  />
                </div>
              </div>
            </div>
          </motion.section>

          {/* MEDICINES */}

          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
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
                className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#315D50]"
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
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                        <span className="hidden sm:inline">Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* NAME */}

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
                        className="w-full rounded-lg border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#789C85]"
                      />
                    </div>

                    {/* QUANTITY */}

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
                        className="w-full rounded-lg border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#789C85]"
                      />
                    </div>

                    {/* ACTUAL PRICE */}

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
                        className="w-full rounded-lg border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#789C85]"
                      />
                    </div>

                    {/* CHARGED PRICE */}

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
                        className="w-full rounded-lg border border-[#DCE7DF] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#789C85]"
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

          {/* FINANCIAL SUMMARY */}

          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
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
                <p className="text-xs text-[#C1D3C7]">Total Actual Cost</p>
                <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                  {formatCurrency(totals.actualCost)}
                </p>
                <p className="mt-1 text-xs text-[#B7CABE]">
                  Your medicine expense
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-[#C1D3C7]">Total Charged</p>
                <p className="mt-2 text-xl font-bold text-white sm:text-2xl">
                  {formatCurrency(totals.chargedAmount)}
                </p>
                <p className="mt-1 text-xs text-[#B7CABE]">
                  Amount charged to patient
                </p>
              </div>

              <div className="rounded-xl border border-[#A8BFAE]/30 bg-[#A8BFAE]/10 p-4">
                <p className="flex items-center gap-2 text-xs text-[#DCE7DF]">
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

          {/* FORM ACTIONS */}

          <div className="flex flex-col-reverse gap-3 pb-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/visits")}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#D2DFD5] bg-white px-6 py-3 text-sm font-semibold text-[#476457] hover:bg-[#EDF3EE]"
            >
              <ArrowLeft size={17} />
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || fetchLoading || patients.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-7 py-3 text-sm font-semibold text-white hover:bg-[#315D50] disabled:cursor-not-allowed disabled:opacity-60"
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
          </div>
        </form>
      </div>

      {/* NEW PATIENT MODAL */}

      <AnimatePresence>
        {showPatientModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closePatientModal();
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
            >
              {/* MODAL HEADER */}

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
                      <UserPlus size={20} />
                    </span>

                    <span className="text-sm font-semibold text-[#476457]">
                      Patient Registration
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#23483F]">
                    Register New Patient
                  </h2>

                  <p className="mt-1 text-xs text-[#829187]">
                    Add patient details before creating their visit.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={creatingPatient}
                  onClick={closePatientModal}
                  className="rounded-lg p-2 text-[#789084] hover:bg-[#F1F5F1] hover:text-red-500 disabled:opacity-50"
                >
                  <X size={21} />
                </button>
              </div>

              {/* PATIENT ERROR */}

              {patientError && (
                <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  {patientError}
                </div>
              )}

              {/* PATIENT SUCCESS */}

              <AnimatePresence>
                {patientSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
                  >
                    <CheckCircle2 size={21} className="shrink-0" />

                    <div>
                      <p>{patientSuccess}</p>
                      <p className="mt-1 text-xs text-green-600">
                        Patient has been added to the patient list.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handlePatientSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* NAME */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Full Name *
                    </label>
                    <input
                      name="name"
                      value={patientForm.name}
                      onChange={handlePatientChange}
                      required
                      placeholder="Patient name"
                      className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    />
                  </div>

                  {/* DOB */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={patientForm.dateOfBirth}
                      onChange={handlePatientChange}
                      max={new Date().toISOString().split("T")[0]}
                      required
                      className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    />
                  </div>

                  {/* GENDER */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Gender *
                    </label>
                    <select
                      name="gender"
                      value={patientForm.gender}
                      onChange={handlePatientChange}
                      required
                      className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* PHONE */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={patientForm.phone}
                      onChange={handlePatientChange}
                      required
                      placeholder="Phone number"
                      className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    />
                  </div>

                  {/* EMAIL */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={patientForm.email}
                      onChange={handlePatientChange}
                      placeholder="Email address"
                      className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    />
                  </div>

                  {/* BLOOD GROUP */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Blood Group
                    </label>
                    <select
                      name="bloodGroup"
                      value={patientForm.bloodGroup}
                      onChange={handlePatientChange}
                      className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    >
                      {[
                        "Unknown",
                        "A+",
                        "A-",
                        "B+",
                        "B-",
                        "AB+",
                        "AB-",
                        "O+",
                        "O-",
                      ].map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* ADDRESS */}

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Address *
                    </label>
                    <textarea
                      name="address"
                      value={patientForm.address}
                      onChange={handlePatientChange}
                      required
                      rows={2}
                      placeholder="Patient address"
                      className="w-full resize-none rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    />
                  </div>

                  {/* EMERGENCY NAME */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Emergency Contact Name
                    </label>
                    <input
                      name="emergencyContactName"
                      value={patientForm.emergencyContactName}
                      onChange={handlePatientChange}
                      placeholder="Contact person"
                      className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    />
                  </div>

                  {/* EMERGENCY PHONE */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#476457]">
                      Emergency Contact Phone
                    </label>
                    <input
                      type="tel"
                      name="emergencyContactPhone"
                      value={patientForm.emergencyContactPhone}
                      onChange={handlePatientChange}
                      placeholder="Emergency phone"
                      className="w-full rounded-xl border border-[#DCE7DF] bg-[#FAFCFA] px-4 py-3 text-sm outline-none focus:border-[#789C85]"
                    />
                  </div>
                </div>

                {/* MODAL ACTIONS */}

                <div className="flex flex-col-reverse gap-3 border-t border-[#E6EEE8] pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={creatingPatient}
                    onClick={closePatientModal}
                    className="rounded-xl border border-[#DCE7DF] px-5 py-3 text-sm font-semibold text-[#476457] hover:bg-[#F3F6F3] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={creatingPatient}
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#315D50] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {creatingPatient ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Registering...
                      </>
                    ) : (
                      <>
                        <UserPlus size={17} />
                        Register Patient
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AddVisit;
