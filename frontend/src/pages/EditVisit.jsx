
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";

import {
  ArrowLeft,
  ClipboardList,
  UserRound,
  CalendarDays,
  Pill,
  Plus,
  Trash2,
  Save,
  LoaderCircle,
  AlertCircle,
  Stethoscope,
  IndianRupee,
} from "lucide-react";

import {
  fetchAllVisits,
  updateVisit,
} from "../features/visits/visitSlice";

const initialMedicine = {
  name: "",
  quantity: 1,
  actualPrice: 0,
  chargedPrice: 0,
};

const EditVisit = () => {
  const { visitId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    visits,
    fetchLoading,
    fetchError,
    updateLoading,
    updateError,
  } = useSelector((state) => state.visits);

  const [formData, setFormData] = useState({
    visitDate: "",
    symptoms: "",
    diagnosis: "",
    doctorNotes: "",
    medicines: [],
  });

  const [formError, setFormError] = useState("");

  // Find the selected visit from Redux
  const currentVisit = useMemo(
    () => visits.find((visit) => visit._id === visitId),
    [visits, visitId]
  );

  // Fetch visits if the selected visit is not already available
  useEffect(() => {
    if (!currentVisit) {
      dispatch(fetchAllVisits());
    }
  }, [dispatch, currentVisit]);

  // Prefill form when visit data becomes available
  useEffect(() => {
    if (!currentVisit) return;

    setFormData({
      visitDate: currentVisit.visitDate
        ? new Date(currentVisit.visitDate).toISOString().split("T")[0]
        : "",

      symptoms: Array.isArray(currentVisit.symptoms)
        ? currentVisit.symptoms.join(", ")
        : "",

      diagnosis: currentVisit.diagnosis || "",
      doctorNotes: currentVisit.doctorNotes || "",

      medicines: (currentVisit.medicines || []).map((medicine) => ({
        name: medicine.name || "",
        quantity: medicine.quantity ?? 1,
        actualPrice: medicine.actualPrice ?? 0,
        chargedPrice: medicine.chargedPrice ?? 0,
      })),
    });
  }, [currentVisit]);

  // Update normal form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update medicine fields
  const handleMedicineChange = (index, field, value) => {
    setFormData((prev) => {
      const updatedMedicines = [...prev.medicines];

      updatedMedicines[index] = {
        ...updatedMedicines[index],
        [field]: value,
      };

      return {
        ...prev,
        medicines: updatedMedicines,
      };
    });
  };

  // Add medicine
  const addMedicine = () => {
    setFormData((prev) => ({
      ...prev,
      medicines: [...prev.medicines, { ...initialMedicine }],
    }));
  };

  // Remove medicine
  const removeMedicine = (index) => {
    setFormData((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index),
    }));
  };

  // Calculate totals automatically
  const totalActualCost = formData.medicines.reduce(
    (total, medicine) =>
      total +
      (Number(medicine.quantity) || 0) *
        (Number(medicine.actualPrice) || 0),
    0
  );

  const totalCharged = formData.medicines.reduce(
    (total, medicine) =>
      total +
      (Number(medicine.quantity) || 0) *
        (Number(medicine.chargedPrice) || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  // Submit updated visit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!currentVisit?.patient?._id) {
      setFormError("Patient information is unavailable. Please refresh the page.");
      return;
    }

    const symptoms = formData.symptoms
      .split(",")
      .map((symptom) => symptom.trim())
      .filter(Boolean);

    if (symptoms.length === 0) {
      setFormError("Please enter at least one symptom.");
      return;
    }

    if (!formData.diagnosis.trim()) {
      setFormError("Please enter a diagnosis.");
      return;
    }

    for (const medicine of formData.medicines) {
      if (
        !medicine.name.trim() ||
        !Number.isFinite(Number(medicine.quantity)) ||
        Number(medicine.quantity) < 1 ||
        !Number.isFinite(Number(medicine.actualPrice)) ||
        Number(medicine.actualPrice) < 0 ||
        !Number.isFinite(Number(medicine.chargedPrice)) ||
        Number(medicine.chargedPrice) < 0
      ) {
        setFormError("Please provide valid details for every medicine.");
        return;
      }
    }

    const visitData = {
      patient: currentVisit.patient._id,
      visitDate: formData.visitDate,
      symptoms,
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
      await dispatch(
        updateVisit({
          visitId,
          visitData,
        })
      ).unwrap();

      navigate(`/visits/${visitId}`);
    } catch (error) {
      console.error("Failed to update visit:", error);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#DCE7DF] bg-white px-4 py-3 text-sm text-[#23483F] outline-none transition placeholder:text-[#A0ADA4] focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF]";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#476457]";

  // Loading state
  if (fetchLoading && !currentVisit) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={32}
          className="animate-spin text-[#23483F]"
        />
      </div>
    );
  }

  // Fetch error or visit not found
  if (!currentVisit) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        <AlertCircle size={24} className="mb-2" />
        <p>{fetchError || "Visit not found."}</p>

        <Link
          to="/visits"
          className="mt-4 inline-block font-semibold underline"
        >
          Back to visits
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">

      {/* Header */}
      <div>
        <Link
          to={`/visits/${visitId}`}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#476457] transition hover:text-[#23483F]"
        >
          <ArrowLeft size={17} />
          Back to visit details
        </Link>

        <p className="text-sm font-semibold uppercase tracking-wider text-[#82978A]">
          Visit Management
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#23483F] sm:text-3xl">
          Edit Visit
        </h1>

        <p className="mt-2 text-sm text-[#82978A]">
          Update diagnosis, symptoms, medicines and visit information.
        </p>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* Patient Information */}
        <section className="rounded-2xl border border-[#E1E9E2] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
              <UserRound size={20} />
            </div>

            <div>
              <h2 className="font-bold text-[#23483F]">
                Patient Information
              </h2>
              <p className="text-xs text-[#82978A]">
                Patient linked to this visit
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F3F6F3] p-4">
            <p className="font-semibold text-[#23483F]">
              {currentVisit.patient?.name || "Patient unavailable"}
            </p>

            <p className="mt-1 text-xs text-[#82978A]">
              {currentVisit.patient?.patientId || ""}
            </p>
          </div>
        </section>

        {/* Visit Information */}
        <section className="rounded-2xl border border-[#E1E9E2] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
              <ClipboardList size={20} />
            </div>

            <div>
              <h2 className="font-bold text-[#23483F]">
                Visit Information
              </h2>
              <p className="text-xs text-[#82978A]">
                Date, symptoms and diagnosis
              </p>
            </div>
          </div>

          <div className="space-y-5">

            <div>
              <label className={labelClass}>
                <CalendarDays size={15} className="mr-2 inline" />
                Visit Date *
              </label>

              <input
                type="date"
                name="visitDate"
                value={formData.visitDate}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Symptoms *
              </label>

              <input
                type="text"
                name="symptoms"
                value={formData.symptoms}
                onChange={handleChange}
                className={inputClass}
                placeholder="Fever, Headache, Body Pain"
                required
              />

              <p className="mt-2 text-xs text-[#82978A]">
                Separate multiple symptoms with commas.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                <Stethoscope size={15} className="mr-2 inline" />
                Diagnosis *
              </label>

              <input
                type="text"
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                className={inputClass}
                placeholder="Enter diagnosis"
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Doctor Notes
              </label>

              <textarea
                name="doctorNotes"
                value={formData.doctorNotes}
                onChange={handleChange}
                rows={4}
                className={inputClass}
                placeholder="Enter additional notes..."
              />
            </div>
          </div>
        </section>

        {/* Medicines */}
        <section className="rounded-2xl border border-[#E1E9E2] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
                <Pill size={20} />
              </div>

              <div>
                <h2 className="font-bold text-[#23483F]">
                  Medicines
                </h2>

                <p className="text-xs text-[#82978A]">
                  Update medicines and their prices
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={addMedicine}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315C50]"
            >
              <Plus size={17} />
              Add Medicine
            </button>
          </div>

          {formData.medicines.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#C9D8CC] bg-[#F8FAF8] p-8 text-center">
              <Pill
                size={28}
                className="mx-auto mb-3 text-[#82978A]"
              />

              <p className="text-sm font-semibold text-[#476457]">
                No medicines added
              </p>

              <p className="mt-1 text-xs text-[#82978A]">
                Click Add Medicine to add a medicine to this visit.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {formData.medicines.map((medicine, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-[#E1E9E2] bg-[#F8FAF8] p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#23483F]">
                      Medicine {index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeMedicine(index)}
                      className="inline-flex items-center gap-1.5 rounded-lg p-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div className="sm:col-span-2">
                      <label className={labelClass}>
                        Medicine Name *
                      </label>

                      <input
                        type="text"
                        value={medicine.name}
                        onChange={(e) =>
                          handleMedicineChange(
                            index,
                            "name",
                            e.target.value
                          )
                        }
                        className={inputClass}
                        placeholder="Enter medicine name"
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Quantity *
                      </label>

                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={medicine.quantity}
                        onChange={(e) =>
                          handleMedicineChange(
                            index,
                            "quantity",
                            e.target.value
                          )
                        }
                        className={inputClass}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Actual Price (₹) *
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={medicine.actualPrice}
                        onChange={(e) =>
                          handleMedicineChange(
                            index,
                            "actualPrice",
                            e.target.value
                          )
                        }
                        className={inputClass}
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>
                        Charged Price (₹) *
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={medicine.chargedPrice}
                        onChange={(e) =>
                          handleMedicineChange(
                            index,
                            "chargedPrice",
                            e.target.value
                          )
                        }
                        className={inputClass}
                        required
                      />
                    </div>

                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E1E9E2] pt-4">
                    <div>
                      <p className="text-xs text-[#82978A]">
                        Actual Total
                      </p>
                      <p className="mt-1 font-bold text-[#476457]">
                        {formatCurrency(
                          Number(medicine.quantity || 0) *
                            Number(medicine.actualPrice || 0)
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#82978A]">
                        Charged Total
                      </p>
                      <p className="mt-1 font-bold text-[#23483F]">
                        {formatCurrency(
                          Number(medicine.quantity || 0) *
                            Number(medicine.chargedPrice || 0)
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Cost Summary */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[#F3F6F3] p-4">
              <p className="text-xs text-[#82978A]">
                Total Actual Cost
              </p>
              <p className="mt-2 text-lg font-bold text-[#476457]">
                {formatCurrency(totalActualCost)}
              </p>
            </div>

            <div className="rounded-xl bg-[#F3F6F3] p-4">
              <p className="text-xs text-[#82978A]">
                Total Charged
              </p>
              <p className="mt-2 text-lg font-bold text-[#23483F]">
                {formatCurrency(totalCharged)}
              </p>
            </div>

            <div className="rounded-xl bg-[#EAF0EB] p-4">
              <p className="text-xs text-[#82978A]">
                Difference
              </p>
              <p className="mt-2 text-lg font-bold text-[#23483F]">
                {formatCurrency(totalCharged - totalActualCost)}
              </p>
            </div>
          </div>
        </section>

        {/* Errors */}
        {(formError || updateError) && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {formError || updateError}
          </div>
        )}

        {/* Form Actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            to={`/visits/${visitId}`}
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
                Updating Visit...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Changes
              </>
            )}
          </button>
        </div>

      </motion.form>
    </div>
  );
};

export default EditVisit;
