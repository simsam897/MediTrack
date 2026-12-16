
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import {
  Activity,
  CalendarDays,
  IndianRupee,
  TrendingUp,
  RefreshCw,
  Users,
  FileText,
  ChartColumnIncreasing,
} from "lucide-react";

import {
  fetchMonthlyAnalytics,
  fetchYearlyAnalytics,
} from "../features/analytics/analyticsSlice";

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

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const StatCard = ({ title, value, icon: Icon, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    className="rounded-2xl border border-[#E1EAE3] bg-white p-5 shadow-sm"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-[#789084]">{title}</p>
        <h3 className="mt-2 text-2xl font-bold text-[#23483F]">
          {value}
        </h3>
      </div>

      <div className="rounded-xl bg-[#EAF1EB] p-3">
        <Icon size={22} className="text-[#476457]" />
      </div>
    </div>

    <p className="mt-3 text-xs text-[#789084]">{description}</p>
  </motion.div>
);

const Analytics = () => {
  const dispatch = useDispatch();

  const {
    monthlyData,
    yearlyData,
    monthlyLoading,
    yearlyLoading,
    monthlyError,
    yearlyError,
  } = useSelector((state) => state.analytics);

  const currentDate = new Date();

  const [analyticsType, setAnalyticsType] = useState("monthly");
  const [month, setMonth] = useState(String(currentDate.getMonth() + 1));
  const [year, setYear] = useState(String(currentDate.getFullYear()));

  const loading =
    analyticsType === "monthly" ? monthlyLoading : yearlyLoading;

  const error =
    analyticsType === "monthly" ? monthlyError : yearlyError;

  const analyticsData =
    analyticsType === "monthly" ? monthlyData : yearlyData;

  // Fetch current month's analytics when the page opens
  useEffect(() => {
    dispatch(
      fetchMonthlyAnalytics({
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
      })
    );
  }, [dispatch]);

  const handleApplyFilters = () => {
    if (!year || Number(year) < 2000 || !Number.isInteger(Number(year))) {
      return;
    }

    if (analyticsType === "monthly") {
      dispatch(
        fetchMonthlyAnalytics({
          month: Number(month),
          year: Number(year),
        })
      );
    } else {
      dispatch(
        fetchYearlyAnalytics({
          year: Number(year),
        })
      );
    }
  };

  const handleRefresh = () => {
    handleApplyFilters();
  };

  const totalVisits = analyticsData?.totalVisits || 0;
  const totalActualCost = analyticsData?.totalActualCost || 0;
  const totalCharged = analyticsData?.totalCharged || 0;
  const totalProfit = analyticsData?.totalProfit || 0;

  const visits = analyticsData?.visits || [];
  const monthlyBreakdown = yearlyData?.monthlyBreakdown || [];

  const maxVisits = Math.max(
    1,
    ...monthlyBreakdown.map((item) => item.totalVisits || 0)
  );

  const maxRevenue = Math.max(
    1,
    ...monthlyBreakdown.map((item) => item.totalCharged || 0),
    ...monthlyBreakdown.map((item) => item.totalActualCost || 0)
  );

  return (
    <div className="min-h-screen bg-[#F3F6F3] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-[#789084]">
              <ChartColumnIncreasing size={17} />
              Clinic Performance
            </div>

            <h1 className="mt-2 text-2xl font-bold text-[#23483F] sm:text-3xl">
              Analytics Overview
            </h1>

            <p className="mt-1 text-sm text-[#789084]">
              Understand your clinic's visits and financial performance.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#DCE7DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#476457] transition hover:bg-[#EAF1EB] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-[#E1EAE3] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays size={19} className="text-[#476457]" />
            <h2 className="font-semibold text-[#23483F]">
              Select Analytics Period
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <div>
              <label className="mb-2 block text-sm font-medium text-[#476457]">
                Analytics Type
              </label>

              <select
                value={analyticsType}
                onChange={(e) => setAnalyticsType(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] px-3 py-3 text-sm outline-none focus:border-[#476457]"
              >
                <option value="monthly">Monthly Analytics</option>
                <option value="yearly">Yearly Analytics</option>
              </select>
            </div>

            {analyticsType === "monthly" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-[#476457]">
                  Month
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

            <div>
              <label className="mb-2 block text-sm font-medium text-[#476457]">
                Year
              </label>

              <input
                type="number"
                min="2000"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] px-3 py-3 text-sm outline-none focus:border-[#476457]"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={handleApplyFilters}
                disabled={loading || !year || (analyticsType === "monthly" && !month)}
                className="w-full rounded-xl bg-[#23483F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#315E51] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Statistics */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-2xl bg-[#E1EAE3]"
              />
            ))}
          </div>
        ) : analyticsData ? (
          <>
            <div>
              <h2 className="mb-4 font-semibold text-[#23483F]">
                {analyticsType === "monthly"
                  ? `${MONTHS[Number(analyticsData.selectedMonth) - 1]} ${analyticsData.selectedYear}`
                  : `Year ${analyticsData.selectedYear}`}{" "}
                Summary
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  title="Total Visits"
                  value={totalVisits}
                  icon={Activity}
                  description="Total patient visits in this period"
                  delay={0}
                />

                <StatCard
                  title="Actual Cost"
                  value={formatCurrency(totalActualCost)}
                  icon={IndianRupee}
                  description="Actual medicine cost"
                  delay={0.1}
                />

                <StatCard
                  title="Total Charged"
                  value={formatCurrency(totalCharged)}
                  icon={Users}
                  description="Amount charged to patients"
                  delay={0.2}
                />

                <StatCard
                  title="Medicine Profit"
                  value={formatCurrency(totalProfit)}
                  icon={TrendingUp}
                  description="Charged amount minus actual cost"
                  delay={0.3}
                />
              </div>
            </div>

            {/* Yearly charts */}
            {analyticsType === "yearly" && (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {/* Visit chart */}
                <div className="rounded-2xl border border-[#E1EAE3] bg-white p-5 shadow-sm">
                  <h3 className="font-semibold text-[#23483F]">
                    Monthly Visits
                  </h3>

                  <p className="mt-1 text-xs text-[#789084]">
                    Number of visits in each month
                  </p>

                  {monthlyBreakdown.length === 0 ? (
                    <p className="py-12 text-center text-sm text-[#789084]">
                      No visit data available for this year.
                    </p>
                  ) : (
                    <div className="mt-7 flex h-52 items-end gap-2 sm:gap-3">
                      {MONTHS.map((name, index) => {
                        const item = monthlyBreakdown.find(
                          (entry) => entry._id === index + 1
                        );

                        const count = item?.totalVisits || 0;
                        const height = (count / maxVisits) * 100;

                        return (
                          <div
                            key={name}
                            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                          >
                            <span className="text-[10px] font-semibold text-[#476457] sm:text-xs">
                              {count || ""}
                            </span>

                            <div className="flex h-full w-full items-end">
                              <div
                                className="w-full rounded-t-md bg-[#729783] transition-all duration-500"
                                style={{
                                  height: `${count ? Math.max(height, 3) : 0}%`,
                                }}
                              />
                            </div>

                            <span className="text-[9px] text-[#789084] sm:text-[11px]">
                              {name.slice(0, 3)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Financial chart */}
                <div className="rounded-2xl border border-[#E1EAE3] bg-white p-5 shadow-sm">
                  <h3 className="font-semibold text-[#23483F]">
                    Monthly Financial Performance
                  </h3>

                  <p className="mt-1 text-xs text-[#789084]">
                    Actual cost compared with charged amount
                  </p>

                  <div className="mt-5 flex flex-wrap gap-4 text-xs text-[#789084]">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-sm bg-[#A8BFAE]" />
                      Actual Cost
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-sm bg-[#315E51]" />
                      Charged
                    </div>
                  </div>

                  {monthlyBreakdown.length === 0 ? (
                    <p className="py-12 text-center text-sm text-[#789084]">
                      No financial data available for this year.
                    </p>
                  ) : (
                    <div className="mt-5 flex h-52 items-end gap-2 sm:gap-3">
                      {MONTHS.map((name, index) => {
                        const item = monthlyBreakdown.find(
                          (entry) => entry._id === index + 1
                        );

                        const actual = item?.totalActualCost || 0;
                        const charged = item?.totalCharged || 0;

                        return (
                          <div
                            key={name}
                            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                          >
                            <div className="flex h-full w-full items-end justify-center gap-0.5">
                              <div
                                className="w-1/2 rounded-t-sm bg-[#A8BFAE]"
                                style={{
                                  height: `${actual ? Math.max((actual / maxRevenue) * 100, 3) : 0}%`,
                                }}
                                title={`Actual: ${formatCurrency(actual)}`}
                              />

                              <div
                                className="w-1/2 rounded-t-sm bg-[#315E51]"
                                style={{
                                  height: `${charged ? Math.max((charged / maxRevenue) * 100, 3) : 0}%`,
                                }}
                                title={`Charged: ${formatCurrency(charged)}`}
                              />
                            </div>

                            <span className="text-[9px] text-[#789084] sm:text-[11px]">
                              {name.slice(0, 3)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Visit records */}
            <div className="overflow-hidden rounded-2xl border border-[#E1EAE3] bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-2 border-b border-[#E1EAE3] p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold text-[#23483F]">
                    Visit Records
                  </h2>
                  <p className="mt-1 text-xs text-[#789084]">
                    {visits.length} visits found in the selected period
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-[#789084]">
                  <FileText size={16} />
                  {analyticsType === "monthly" ? "Monthly Records" : "Yearly Records"}
                </div>
              </div>

              {visits.length === 0 ? (
                <div className="p-10 text-center">
                  <FileText
                    size={30}
                    className="mx-auto text-[#A8BFAE]"
                  />
                  <p className="mt-3 font-medium text-[#476457]">
                    No visits found
                  </p>
                  <p className="mt-1 text-sm text-[#789084]">
                    There are no visits in this selected period.
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile cards */}
                  <div className="divide-y divide-[#EAF0EB] md:hidden">
                    {visits.map((visit) => (
                      <div key={visit._id} className="space-y-2 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-semibold text-[#23483F]">
                            {visit.patient?.name || "Unknown Patient"}
                          </p>

                          <span className="text-xs text-[#789084]">
                            {formatDate(visit.visitDate)}
                          </span>
                        </div>

                        <p className="text-sm text-[#789084]">
                          {visit.diagnosis}
                        </p>

                        <div className="flex flex-wrap justify-between gap-2 text-sm">
                          <span className="text-[#476457]">
                            Charged: {formatCurrency(visit.totalCharged)}
                          </span>

                          <span className="font-semibold text-[#315E51]">
                            Profit: {formatCurrency(
                              visit.totalCharged - visit.totalActualCost
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#F3F6F3] text-xs uppercase text-[#789084]">
                        <tr>
                          <th className="px-5 py-4">Patient</th>
                          <th className="px-5 py-4">Visit Date</th>
                          <th className="px-5 py-4">Diagnosis</th>
                          <th className="px-5 py-4">Actual Cost</th>
                          <th className="px-5 py-4">Charged</th>
                          <th className="px-5 py-4">Profit</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[#EAF0EB]">
                        {visits.map((visit) => (
                          <tr key={visit._id} className="hover:bg-[#F8FAF8]">
                            <td className="px-5 py-4 font-medium text-[#23483F]">
                              {visit.patient?.name || "Unknown Patient"}
                            </td>

                            <td className="px-5 py-4 text-[#789084]">
                              {formatDate(visit.visitDate)}
                            </td>

                            <td className="px-5 py-4 text-[#476457]">
                              {visit.diagnosis}
                            </td>

                            <td className="px-5 py-4 text-[#476457]">
                              {formatCurrency(visit.totalActualCost)}
                            </td>

                            <td className="px-5 py-4 text-[#476457]">
                              {formatCurrency(visit.totalCharged)}
                            </td>

                            <td className="px-5 py-4 font-semibold text-[#315E51]">
                              {formatCurrency(
                                visit.totalCharged - visit.totalActualCost
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </>
        ) : !loading && !error ? (
          <div className="rounded-2xl border border-[#E1EAE3] bg-white p-10 text-center text-sm text-[#789084]">
            Select a period and apply filters to view analytics.
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Analytics;
