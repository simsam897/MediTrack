import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

import {
  Users,
  ClipboardList,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Plus,
  UserPlus,
  CalendarDays,
  ArrowUpRight,
  ArrowRight,
  Activity,
  Stethoscope,
  LoaderCircle,
  AlertCircle,
  Wallet,
  Pill,
} from "lucide-react";

import { fetchDashboardStats } from "../features/dashboard/dashboardSlice";
import { fetchAllVisits } from "../features/visits/visitSlice";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getMonthLabel = (date) => {
  return date.toLocaleDateString("en-IN", {
    month: "short",
  });
};

function Dashboard() {
  const dispatch = useDispatch();

  const {
    stats,
    loading: statsLoading,
    error: statsError,
  } = useSelector((state) => state.dashboard);

  const {
    visits = [],
    fetchLoading: visitsLoading,
    fetchError: visitsError,
  } = useSelector((state) => state.visits);

  // Fetch dashboard data
  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchAllVisits());
  }, [dispatch]);

  // Refresh dashboard
  const handleRefresh = () => {
    dispatch(fetchDashboardStats());
    dispatch(fetchAllVisits());
  };

  // Generate the last six months
  const monthlyData = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);

      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: getMonthLabel(date),
        visits: 0,
        charged: 0,
        actual: 0,
      };
    });

    const monthMap = new Map(months.map((month) => [month.key, month]));

    visits.forEach((visit) => {
      if (!visit.visitDate) return;

      const date = new Date(visit.visitDate);

      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const month = monthMap.get(key);

      if (month) {
        month.visits += 1;
        month.charged += Number(visit.totalCharged || 0);
        month.actual += Number(visit.totalActualCost || 0);
      }
    });

    return months;
  }, [visits]);

  const maxVisits = Math.max(...monthlyData.map((month) => month.visits), 1);

  const maxRevenue = Math.max(...monthlyData.map((month) => month.charged), 1);

  // Recent five visits
  const recentVisits = useMemo(() => {
    return [...visits]
      .sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate))
      .slice(0, 5);
  }, [visits]);

  const statCards = [
    {
      title: "Total Patients",
      value: stats?.totalPatients ?? 0,
      icon: Users,
      description: "Registered patients",
      color: "bg-[#E5EFE8]",
      iconColor: "text-[#315C50]",
    },
    {
      title: "Total Visits",
      value: stats?.totalVisits ?? 0,
      icon: ClipboardList,
      description: "Total consultations",
      color: "bg-[#E8EDF5]",
      iconColor: "text-[#536D99]",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(stats?.totalCharged),
      icon: Wallet,
      description: "Total amount charged",
      color: "bg-[#F3EDDF]",
      iconColor: "text-[#A17C36]",
    },
    {
      title: "Medicine Profit",
      value: formatCurrency(stats?.totalProfit),
      icon: TrendingUp,
      description: "Charged minus actual cost",
      color: "bg-[#EAE7F3]",
      iconColor: "text-[#75649D]",
    },
  ];

  const pageLoading = statsLoading && !stats;

  return (
    <div className="min-h-screen bg-[#F3F6F3] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-sm font-medium text-[#789084]">
              Clinic Management / Overview
            </p>

            <h1 className="mt-1 text-2xl font-bold text-[#23483F] sm:text-3xl">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-[#789084]">
              Here's what's happening at your clinic.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleRefresh}
              disabled={statsLoading || visitsLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE7DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#476457] transition hover:bg-[#EAF0EB] disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={statsLoading || visitsLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              to="/visits/add"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#315C50]"
            >
              <Plus size={17} />
              New Visit
            </Link>
          </div>
        </motion.div>

        {/* ERROR MESSAGES */}
        {(statsError || visitsError) && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <div>
              <p className="font-semibold">
                Unable to load some dashboard information.
              </p>

              <p className="mt-1">{statsError || visitsError}</p>

              <button
                onClick={handleRefresh}
                className="mt-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* STATISTICS CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card, index) => {
            const Icon = card.icon;

            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#789084]">
                      {card.title}
                    </p>

                    <h2 className="mt-3 break-words text-2xl font-bold text-[#23483F]">
                      {pageLoading ? (
                        <span className="inline-block h-7 w-24 animate-pulse rounded bg-[#EAF0EB]" />
                      ) : (
                        card.value
                      )}
                    </h2>

                    <p className="mt-2 text-xs text-[#91A198]">
                      {card.description}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon size={23} className={card.iconColor} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* FINANCIAL SUMMARY */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#E5EFE8] p-2.5 text-[#315C50]">
                <IndianRupee size={20} />
              </div>

              <div>
                <p className="text-sm text-[#789084]">Actual Medicine Cost</p>

                <h3 className="mt-1 text-xl font-bold text-[#23483F]">
                  {formatCurrency(stats?.totalActualCost)}
                </h3>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#F3EDDF] p-2.5 text-[#A17C36]">
                <Wallet size={20} />
              </div>

              <div>
                <p className="text-sm text-[#789084]">Total Amount Charged</p>

                <h3 className="mt-1 text-xl font-bold text-[#23483F]">
                  {formatCurrency(stats?.totalCharged)}
                </h3>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="rounded-2xl border border-[#DCE7DF] bg-[#23483F] p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/10 p-2.5 text-white">
                <TrendingUp size={20} />
              </div>

              <div>
                <p className="text-sm text-[#DCE7DF]">Medicine Profit</p>

                <h3 className="mt-1 text-xl font-bold text-white">
                  {formatCurrency(stats?.totalProfit)}
                </h3>
              </div>
            </div>
          </motion.div>
        </div>

        {/* CHARTS */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* MONTHLY VISITS CHART */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-[#23483F]">Monthly Visits</h2>

                <p className="mt-1 text-xs text-[#789084]">
                  Consultation activity over the last six months
                </p>
              </div>

              <div className="rounded-xl bg-[#E5EFE8] p-2.5 text-[#315C50]">
                <Activity size={20} />
              </div>
            </div>

            <div className="flex h-56 items-end gap-3 border-b border-l border-[#E8EEE9] px-2 pb-0 pt-4 sm:gap-5">
              {monthlyData.map((month, index) => {
                const height =
                  month.visits === 0
                    ? 3
                    : Math.max((month.visits / maxVisits) * 100, 8);

                return (
                  <div
                    key={month.key}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  >
                    <span className="mb-2 text-xs font-semibold text-[#476457]">
                      {month.visits}
                    </span>

                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{
                        duration: 0.7,
                        delay: index * 0.08,
                      }}
                      className="w-full max-w-12 rounded-t-lg bg-[#789B88] transition hover:bg-[#23483F]"
                    />

                    <span className="mt-2 text-xs text-[#789084]">
                      {month.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#789B88]" />
              <span className="text-xs text-[#789084]">Number of visits</span>
            </div>
          </motion.section>

          {/* MONTHLY FINANCIAL CHART */}
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-[#23483F]">
                  Monthly Financial Overview
                </h2>

                <p className="mt-1 text-xs text-[#789084]">
                  Actual cost versus charged amount
                </p>
              </div>

              <div className="rounded-xl bg-[#F3EDDF] p-2.5 text-[#A17C36]">
                <Wallet size={20} />
              </div>
            </div>

            <div className="space-y-5">
              {monthlyData.map((month, index) => {
                const chargedWidth = (month.charged / maxRevenue) * 100;

                const actualWidth = (month.actual / maxRevenue) * 100;

                return (
                  <div key={month.key}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#476457]">
                        {month.label}
                      </span>

                      <span className="text-xs text-[#789084]">
                        {formatCurrency(month.charged)}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="h-2.5 overflow-hidden rounded-full bg-[#EDF1ED]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${chargedWidth}%`,
                          }}
                          transition={{
                            duration: 0.7,
                            delay: index * 0.08,
                          }}
                          className="h-full rounded-full bg-[#315C50]"
                        />
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-[#EDF1ED]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${actualWidth}%`,
                          }}
                          transition={{
                            duration: 0.7,
                            delay: index * 0.08,
                          }}
                          className="h-full rounded-full bg-[#C6A76B]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#315C50]" />
                <span className="text-xs text-[#789084]">Charged amount</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C6A76B]" />
                <span className="text-xs text-[#789084]">Actual cost</span>
              </div>
            </div>
          </motion.section>
        </div>

        {/* QUICK ACTIONS */}
        <section>
          <div className="mb-4">
            <h2 className="font-bold text-[#23483F]">Quick Actions</h2>

            <p className="mt-1 text-xs text-[#789084]">
              Common clinic operations
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Register Patient",
                description: "Add a new patient",
                icon: UserPlus,
                path: "/patients/add",
              },
              {
                title: "Create Visit",
                description: "Record consultation",
                icon: Plus,
                path: "/visits/add",
              },
              {
                title: "All Patients",
                description: "Manage patient records",
                icon: Users,
                path: "/patients",
              },
              {
                title: "All Visits",
                description: "View consultations",
                icon: ClipboardList,
                path: "/visits",
              },
            ].map((action, index) => {
              const Icon = action.icon;

              return (
                <motion.div
                  key={action.title}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                >
                  <Link
                    to={action.path}
                    className="flex items-center justify-between rounded-xl border border-[#DCE7DF] bg-white p-4 shadow-sm transition hover:border-[#A8BFAE] hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-[#E5EFE8] p-3 text-[#315C50]">
                        <Icon size={20} />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-[#23483F]">
                          {action.title}
                        </h3>

                        <p className="mt-1 text-xs text-[#789084]">
                          {action.description}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight size={18} className="text-[#789084]" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* RECENT VISITS */}
        <section className="overflow-hidden rounded-2xl border border-[#DCE7DF] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-[#E8EEE9] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-[#23483F]">
                Recent Patient Visits
              </h2>

              <p className="mt-1 text-xs text-[#789084]">
                Latest consultations recorded in your clinic
              </p>
            </div>

            <Link
              to="/visits"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#476457] hover:text-[#23483F]"
            >
              View All
              <ArrowRight size={16} />
            </Link>
          </div>

          {visitsLoading && visits.length === 0 ? (
            <div className="flex justify-center py-12">
              <LoaderCircle size={28} className="animate-spin text-[#476457]" />
            </div>
          ) : recentVisits.length === 0 ? (
            <div className="py-12 text-center">
              <ClipboardList size={35} className="mx-auto text-[#A8BFAE]" />

              <p className="mt-3 text-sm font-medium text-[#476457]">
                No visits recorded yet.
              </p>

              <Link
                to="/visits/add"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#23483F] underline"
              >
                Create your first visit
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="space-y-3 bg-[#F8FAF8] p-3 md:hidden">
                {recentVisits.map((visit) => (
                  <div
                    key={visit._id}
                    className="rounded-xl border border-[#E1EAE3] bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#23483F]">
                          {visit.patient?.name || "Unknown Patient"}
                        </h3>

                        <p className="mt-1 text-xs text-[#789084]">
                          {visit.patient?.patientId || "N/A"}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-lg bg-[#EAF0EB] px-2 py-1 text-xs text-[#476457]">
                        {formatDate(visit.visitDate)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#789084]">Diagnosis</p>

                        <p className="mt-1 text-sm font-medium text-[#476457]">
                          {visit.diagnosis || "N/A"}
                        </p>
                      </div>

                      <p className="font-bold text-[#23483F]">
                        {formatCurrency(visit.totalCharged)}
                      </p>
                    </div>

                    <Link
                      to={`/visits/${visit._id}`}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#DCE7DF] py-2 text-xs font-semibold text-[#476457] transition hover:bg-[#EAF0EB]"
                    >
                      View Details
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-[#F3F6F3]">
                    <tr className="text-xs font-semibold uppercase tracking-wide text-[#789084]">
                      <th className="px-5 py-4">Patient</th>
                      <th className="px-5 py-4">Visit Date</th>
                      <th className="px-5 py-4">Diagnosis</th>
                      <th className="px-5 py-4">Amount Charged</th>
                      <th className="px-5 py-4 text-center">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#E8EEE9]">
                    {recentVisits.map((visit) => (
                      <tr
                        key={visit._id}
                        className="transition hover:bg-[#F8FAF8]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-full bg-[#DCE7DF] p-2 text-[#23483F]">
                              <Users size={17} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-[#23483F]">
                                {visit.patient?.name || "Unknown Patient"}
                              </p>

                              <p className="mt-1 text-xs text-[#789084]">
                                {visit.patient?.patientId || "N/A"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#476457]">
                          {formatDate(visit.visitDate)}
                        </td>

                        <td className="px-5 py-4 text-sm text-[#476457]">
                          {visit.diagnosis || "N/A"}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-[#23483F]">
                          {formatCurrency(visit.totalCharged)}
                        </td>

                        <td className="px-5 py-4 text-center">
                          <Link
                            to={`/visits/${visit._id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#23483F] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#315C50]"
                          >
                            View
                            <ArrowUpRight size={14} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        {/* FOOTER */}
        <div className="flex flex-col justify-between gap-2 border-t border-[#DCE7DF] pt-4 text-xs text-[#91A198] sm:flex-row">
          <p>Clinic Management Dashboard</p>

          <p>Updated: {new Date().toLocaleDateString("en-IN")}</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
