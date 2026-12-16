import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import {
  FileText,
  CalendarDays,
  IndianRupee,
  Activity,
  TrendingUp,
  Download,
  RefreshCw,
  FileDown,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  fetchMonthlyAnalytics,
  fetchYearlyAnalytics,
} from "../features/analytics/analyticsSlice";

import {
  downloadMonthlyReport,
  downloadYearlyReport,
  clearReportStatus,
} from "../features/reports/reportsSlice";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const ReportStat = ({ title, value, icon: Icon }) => (
  <div className="rounded-2xl border border-[#E1EAE3] bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-[#789084]">{title}</p>
      <div className="rounded-xl bg-[#EAF1EB] p-3">
        <Icon size={21} className="text-[#476457]" />
      </div>
    </div>

    <h3 className="mt-3 text-2xl font-bold text-[#23483F]">{value}</h3>
  </div>
);

const Reports = () => {
  const dispatch = useDispatch();

  const currentDate = new Date();

  const [reportType, setReportType] = useState("monthly");
  const [month, setMonth] = useState(String(currentDate.getMonth() + 1));
  const [year, setYear] = useState(String(currentDate.getFullYear()));
  const [filterError, setFilterError] = useState("");

  // Analytics data is used for the report preview
  const {
    monthlyData,
    yearlyData,
    monthlyLoading,
    yearlyLoading,
    monthlyError,
    yearlyError,
  } = useSelector((state) => state.analytics);

  // PDF download state
  const {
    loading: downloadLoading,
    error: downloadError,
    successMessage,
  } = useSelector((state) => state.reports);

  const previewLoading =
    reportType === "monthly" ? monthlyLoading : yearlyLoading;

  const previewError = reportType === "monthly" ? monthlyError : yearlyError;

  const reportData = reportType === "monthly" ? monthlyData : yearlyData;

  // Load current month's preview when page opens
  useEffect(() => {
    dispatch(
      fetchMonthlyAnalytics({
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
      }),
    );
  }, [dispatch]);

  // Validate selected filters
  const validateFilters = () => {
    const selectedYear = Number(year);

    if (!year || !Number.isInteger(selectedYear) || selectedYear < 2000) {
      setFilterError("Please enter a valid year.");
      return false;
    }

    if (
      reportType === "monthly" &&
      (!month || Number(month) < 1 || Number(month) > 12)
    ) {
      setFilterError("Please select a valid month.");
      return false;
    }

    setFilterError("");
    return true;
  };

  // Fetch report preview
  const handlePreview = () => {
    dispatch(clearReportStatus());

    if (!validateFilters()) return;

    if (reportType === "monthly") {
      dispatch(
        fetchMonthlyAnalytics({
          month: Number(month),
          year: Number(year),
        }),
      );
    } else {
      dispatch(
        fetchYearlyAnalytics({
          year: Number(year),
        }),
      );
    }
  };

  // Download selected PDF
  const handleDownload = () => {
    dispatch(clearReportStatus());

    if (!validateFilters()) return;

    if (reportType === "monthly") {
      dispatch(
        downloadMonthlyReport({
          month: Number(month),
          year: Number(year),
        }),
      );
    } else {
      dispatch(
        downloadYearlyReport({
          year: Number(year),
        }),
      );
    }
  };

  const handleTypeChange = (value) => {
    setReportType(value);
    setFilterError("");
    dispatch(clearReportStatus());
  };

  return (
    <div className="min-h-screen bg-[#F3F6F3] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-[#789084]">
            <FileText size={17} />
            Clinic Documents
          </div>

          <h1 className="mt-2 text-2xl font-bold text-[#23483F] sm:text-3xl">
            Reports Center
          </h1>

          <p className="mt-1 text-sm text-[#789084]">
            Generate and download your clinic's monthly and yearly reports.
          </p>
        </div>

        {/* Report selection */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#E1EAE3] bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex items-center gap-2">
            <CalendarDays size={20} className="text-[#476457]" />
            <h2 className="font-semibold text-[#23483F]">
              Configure Your Report
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Report type */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#476457]">
                Report Type
              </label>

              <select
                value={reportType}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] px-3 py-3 text-sm outline-none focus:border-[#476457]"
              >
                <option value="monthly">Monthly Report</option>
                <option value="yearly">Yearly Report</option>
              </select>
            </div>

            {/* Month */}
            {reportType === "monthly" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-[#476457]">
                  Select Month
                </label>

                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] px-3 py-3 text-sm outline-none focus:border-[#476457]"
                >
                  {MONTHS.map((name, index) => (
                    <option key={name} value={index + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Year */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#476457]">
                Select Year
              </label>

              <input
                type="number"
                min="2000"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] px-3 py-3 text-sm outline-none focus:border-[#476457]"
              />
            </div>
          </div>

          {filterError && (
            <p className="mt-4 text-sm text-red-600">{filterError}</p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handlePreview}
              disabled={previewLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE7DF] bg-white px-5 py-3 text-sm font-semibold text-[#476457] transition hover:bg-[#F3F6F3] disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={previewLoading ? "animate-spin" : ""}
              />
              {previewLoading ? "Loading Preview..." : "Generate Preview"}
            </button>

            <button
              onClick={handleDownload}
              disabled={downloadLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315E51] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {downloadLoading ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <Download size={17} />
              )}

              {downloadLoading ? "Generating PDF..." : "Download PDF"}
            </button>
          </div>
        </motion.div>

        {/* Download feedback */}
        {downloadError && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {downloadError}
          </div>
        )}

        {successMessage && (
          <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle size={19} />
            {successMessage}
          </div>
        )}

        {/* Preview error */}
        {previewError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {previewError}
          </div>
        )}

        {/* Report preview */}
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#23483F]">Report Preview</h2>

            <p className="mt-1 text-sm text-[#789084]">
              Review the summary before downloading your PDF.
            </p>
          </div>

          {previewLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-2xl bg-[#E1EAE3]"
                />
              ))}
            </div>
          ) : reportData ? (
            <>
              <div className="rounded-2xl border border-[#E1EAE3] bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-[#23483F]">
                      {reportType === "monthly"
                        ? `${MONTHS[Number(reportData.selectedMonth) - 1]} ${reportData.selectedYear}`
                        : `Year ${reportData.selectedYear}`}
                    </h3>

                    <p className="mt-1 text-sm text-[#789084]">
                      {reportType === "monthly"
                        ? "Monthly clinic activity report"
                        : "Yearly clinic activity report"}
                    </p>
                  </div>

                  <span className="w-fit rounded-lg bg-[#EAF1EB] px-3 py-2 text-xs font-semibold text-[#476457]">
                    {reportType === "monthly" ? "MONTHLY" : "YEARLY"} REPORT
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <ReportStat
                  title="Total Visits"
                  value={reportData.totalVisits || 0}
                  icon={Activity}
                />

                <ReportStat
                  title="Actual Cost"
                  value={formatCurrency(reportData.totalActualCost)}
                  icon={IndianRupee}
                />

                <ReportStat
                  title="Total Charged"
                  value={formatCurrency(reportData.totalCharged)}
                  icon={FileText}
                />

                <ReportStat
                  title="Medicine Profit"
                  value={formatCurrency(reportData.totalProfit)}
                  icon={TrendingUp}
                />
              </div>

              {/* Yearly monthly breakdown */}
              {reportType === "yearly" && (
                <div className="overflow-hidden rounded-2xl border border-[#E1EAE3] bg-white shadow-sm">
                  <div className="border-b border-[#E1EAE3] p-5">
                    <h3 className="font-semibold text-[#23483F]">
                      Monthly Breakdown
                    </h3>
                    <p className="mt-1 text-xs text-[#789084]">
                      Visit and financial summary for each month.
                    </p>
                  </div>

                  {reportData.monthlyBreakdown?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="bg-[#F3F6F3] text-xs uppercase text-[#789084]">
                          <tr>
                            <th className="px-5 py-4">Month</th>
                            <th className="px-5 py-4">Visits</th>
                            <th className="px-5 py-4">Actual Cost</th>
                            <th className="px-5 py-4">Charged</th>
                            <th className="px-5 py-4">Profit</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-[#EAF0EB]">
                          {reportData.monthlyBreakdown.map((item) => (
                            <tr key={item._id}>
                              <td className="px-5 py-4 font-medium text-[#23483F]">
                                {MONTHS[item._id - 1]}
                              </td>

                              <td className="px-5 py-4 text-[#476457]">
                                {item.totalVisits}
                              </td>

                              <td className="px-5 py-4 text-[#476457]">
                                {formatCurrency(item.totalActualCost)}
                              </td>

                              <td className="px-5 py-4 text-[#476457]">
                                {formatCurrency(item.totalCharged)}
                              </td>

                              <td className="px-5 py-4 font-semibold text-[#315E51]">
                                {formatCurrency(item.totalProfit)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="p-8 text-center text-sm text-[#789084]">
                      No monthly records found for this year.
                    </p>
                  )}
                </div>
              )}

              {/* Download reminder */}
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE7DF] bg-[#EAF1EB] p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-white p-3">
                    <FileDown className="text-[#315E51]" size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#23483F]">
                      Ready to download?
                    </h3>
                    <p className="mt-1 text-sm text-[#789084]">
                      Generate a PDF copy of this report for your records.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleDownload}
                  disabled={downloadLoading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#315E51] disabled:opacity-60"
                >
                  <Download size={17} />
                  Download PDF
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-[#E1EAE3] bg-white p-10 text-center">
              <FileText size={34} className="mx-auto text-[#A8BFAE]" />

              <h3 className="mt-3 font-semibold text-[#23483F]">
                No report preview yet
              </h3>

              <p className="mt-1 text-sm text-[#789084]">
                Select your report period and click Generate Preview.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
