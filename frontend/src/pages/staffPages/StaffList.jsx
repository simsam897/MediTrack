import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";

import {
  Search,
  Users,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  UserRound,
  Mail,
  Phone,
  Power,
  X,
  AlertTriangle,
  Pencil,
  CalendarDays,
  Briefcase,
  Filter,
  Plus,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle,
} from "lucide-react";

import {
  getAllStaff,
  updateStaffStatus,
  resetStaffPassword,
} from "../../features/auth/authSlice";

const StaffList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux state
  const {
    staffList = [],
    staffListLoading,
    staffListError,
    staffPagination,
    staffStatusLoading,
    staffStatusError,
    resetPasswordLoading,
  } = useSelector((state) => state.auth);

  // Filter states
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const limit = 10;

  // Activate / Deactivate modal
  const [selectedStaff, setSelectedStaff] = useState(null);

  // Reset password modal
  const [resetStaff, setResetStaff] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");

  // Build current filters
  const getCurrentFilters = () => {
    const filters = { page, limit };

    if (appliedSearch.trim()) {
      filters.search = appliedSearch.trim();
    }

    if (role) {
      filters.role = role;
    }

    if (status) {
      filters.isActive = status;
    }

    return filters;
  };

  // Fetch staff whenever filters or page change
  useEffect(() => {
    dispatch(getAllStaff(getCurrentFilters()));
  }, [dispatch, appliedSearch, role, status, page]);

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Search
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  // Clear filters
  const handleClearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setRole("");
    setStatus("");
    setPage(1);
  };

  // Refresh staff list
  const handleRefresh = () => {
    dispatch(getAllStaff(getCurrentFilters()));
  };

  // Edit staff
  const handleEdit = (staff) => {
    navigate(`/staff/${staff._id}/edit`);
  };

  // Open status modal
  const openStatusModal = (staff) => {
    setSelectedStaff(staff);
  };

  // Close status modal
  const closeStatusModal = () => {
    if (staffStatusLoading) return;
    setSelectedStaff(null);
  };

  // Activate / deactivate staff
  const handleStatusUpdate = async () => {
    if (!selectedStaff) return;

    try {
      await dispatch(
        updateStaffStatus({
          userId: selectedStaff._id,
          isActive: !selectedStaff.isActive,
        }),
      ).unwrap();

      setSelectedStaff(null);

      await dispatch(getAllStaff(getCurrentFilters())).unwrap();
    } catch (error) {
      console.error("Staff status update failed:", error);
    }
  };

  // Open reset password modal
  const openResetModal = (staff) => {
    setResetStaff(staff);
    setNewPassword("");
    setConfirmPassword("");
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setResetError("");
    setResetSuccess("");
  };

  // Close reset password modal
  const closeResetModal = () => {
    if (resetPasswordLoading) return;

    setResetStaff(null);
    setNewPassword("");
    setConfirmPassword("");
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setResetError("");
    setResetSuccess("");
  };

  // Reset staff password
  const handleResetPassword = async (e) => {
    e.preventDefault();

    setResetError("");
    setResetSuccess("");

    if (!newPassword || !confirmPassword) {
      setResetError("Please fill in both password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setResetError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError("Passwords do not match.");
      return;
    }

    try {
      const response = await dispatch(
        resetStaffPassword({
          userId: resetStaff._id,
          newPassword,
        }),
      ).unwrap();

      setResetSuccess(response.message || "Staff password reset successfully.");

      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setResetError(
        typeof error === "string" ? error : "Unable to reset staff password.",
      );
    }
  };

  const totalStaff = staffPagination?.totalStaff || 0;
  const totalPages = staffPagination?.totalPages || 0;

  return (
    <div className="min-h-screen w-full min-w-0 space-y-4 overflow-x-hidden bg-[#F3F6F3] p-3 sm:space-y-5 sm:p-4 lg:p-5 xl:p-6">
      <div className="mx-auto w-full min-w-0 max-w-[1250px] space-y-4 sm:space-y-5">
        {/* Page Header */}
        <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-[#23483F] sm:text-2xl">
              Staff Management
            </h1>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Manage staff members, account status and passwords.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/staff/create")}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#23483F] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#476457] sm:text-sm"
          >
            <Plus size={16} />
            Add New Staff
          </button>
        </div>

        {/* Statistics */}
        <div className="grid min-w-0 grid-cols-1 gap-3 min-[560px]:grid-cols-3 sm:gap-4">
          {/* Total Staff */}
          <div className="min-w-0 rounded-xl border border-[#DCE7DF] bg-white p-3 shadow-sm sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Total Staff</p>

                <h2 className="mt-1 text-xl font-bold text-[#23483F] sm:text-2xl">
                  {totalStaff}
                </h2>
              </div>

              <div className="shrink-0 rounded-lg bg-[#DCE7DF] p-2 text-[#23483F] sm:p-2.5">
                <Users size={19} />
              </div>
            </div>
          </div>

          {/* Current Page */}
          <div className="min-w-0 rounded-xl border border-[#DCE7DF] bg-white p-3 shadow-sm sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Current Page</p>

                <h2 className="mt-1 text-xl font-bold text-[#23483F] sm:text-2xl">
                  {staffPagination?.currentPage || 1}
                </h2>
              </div>

              <div className="shrink-0 rounded-lg bg-[#DCE7DF] p-2 text-[#23483F] sm:p-2.5">
                <Briefcase size={19} />
              </div>
            </div>
          </div>

          {/* Total Pages */}
          <div className="min-w-0 rounded-xl border border-[#DCE7DF] bg-white p-3 shadow-sm sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Total Pages</p>

                <h2 className="mt-1 text-xl font-bold text-[#23483F] sm:text-2xl">
                  {totalPages}
                </h2>
              </div>

              <div className="shrink-0 rounded-lg bg-[#DCE7DF] p-2 text-[#23483F] sm:p-2.5">
                <CalendarDays size={19} />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="min-w-0 rounded-xl border border-[#DCE7DF] bg-white p-3 shadow-sm sm:p-4">
          <div className="mb-3 flex items-center gap-2">
            <Filter size={16} className="text-[#476457]" />

            <h2 className="text-sm font-semibold text-[#23483F]">
              Search and Filters
            </h2>
          </div>

          <form
            onSubmit={handleSearch}
            className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4"
          >
            {/* Search */}
            <div className="relative min-w-0 xl:col-span-2">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, email or employee ID..."
                className="w-full min-w-0 rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF]"
              />
            </div>

            {/* Role */}
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
              className="w-full min-w-0 rounded-lg border border-gray-200 px-3 py-2.5 text-xs outline-none focus:border-[#476457]"
            >
              <option value="">All Roles</option>
              <option value="doctor">Doctor</option>
              <option value="receptionist">Receptionist</option>
              <option value="accountant">Accountant</option>
            </select>

            {/* Status */}
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full min-w-0 rounded-lg border border-gray-200 px-3 py-2.5 text-xs outline-none focus:border-[#476457]"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            {/* Buttons */}
            <div className="flex min-w-0 flex-wrap gap-2 sm:col-span-2 xl:col-span-4">
              <button
                type="submit"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#23483F] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#476457] sm:flex-none"
              >
                <Search size={14} />
                Search
              </button>

              <button
                type="button"
                onClick={handleClearFilters}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 sm:flex-none"
              >
                <X size={14} />
                Clear Filters
              </button>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={staffListLoading}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#DCE7DF] px-3 py-2.5 text-xs font-semibold text-[#23483F] transition hover:bg-[#F3F6F3] disabled:opacity-50 sm:flex-none"
              >
                <RefreshCw
                  size={14}
                  className={staffListLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </form>
        </div>

        {/* Staff Members */}
        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[#DCE7DF] bg-white shadow-sm">
          {/* Section Header */}
          <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-3 py-3 sm:px-4">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#23483F]">
                Staff Members
              </h2>

              <p className="mt-0.5 text-[10px] text-gray-500 sm:text-xs">
                Showing {staffList.length} staff members on this page
              </p>
            </div>

            <Users size={19} className="shrink-0 text-[#476457]" />
          </div>

          {/* Loading */}
          {staffListLoading ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3">
              <RefreshCw size={25} className="animate-spin text-[#476457]" />

              <p className="text-xs text-gray-500">Loading staff members...</p>
            </div>
          ) : staffListError ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 p-5 text-center">
              <AlertTriangle size={28} className="text-red-500" />

              <p className="text-xs text-red-600">{staffListError}</p>

              <button
                type="button"
                onClick={handleRefresh}
                className="rounded-lg bg-[#23483F] px-4 py-2 text-xs font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : staffList.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-2 p-5 text-center">
              <Users size={32} className="text-gray-300" />

              <h3 className="text-sm font-semibold text-gray-700">
                No Staff Found
              </h3>

              <p className="text-xs text-gray-500">
                No staff members match your current search or filters.
              </p>
            </div>
          ) : (
            <>
              {/* Responsive Staff Cards */}
              <div className="grid min-w-0 grid-cols-1 gap-3 bg-[#F8FAF8] p-2.5 sm:p-3 min-[1100px]:grid-cols-2">
                {staffList.map((staff, index) => (
                  <motion.div
                    key={staff._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.2,
                      delay: Math.min(index * 0.03, 0.2),
                    }}
                    className="flex min-w-0 flex-col rounded-xl border border-[#DCE7DF] bg-white p-3 shadow-sm transition hover:border-[#AFC6B5] hover:shadow-md sm:p-3.5"
                  >
                    {/* Staff identity */}
                    <div className="flex min-w-0 items-center gap-2.5">
                      {staff.profilePicture ? (
                        <img
                          src={staff.profilePicture}
                          alt={staff.userName}
                          className="h-10 w-10 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCE7DF] text-[#23483F]">
                          <UserRound size={19} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-[#23483F]">
                          {staff.userName}
                        </h3>

                        <p className="mt-0.5 flex min-w-0 items-center gap-1 text-[10px] text-gray-500">
                          <Mail size={11} className="shrink-0" />
                          <span className="truncate">{staff.email}</span>
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                          staff.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {staff.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="my-3 border-t border-[#E8EEE9]" />

                    {/* Staff information */}
                    <div className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-3">
                      <div className="min-w-0">
                        <p className="mb-1 text-[10px] text-gray-400">
                          Employee ID
                        </p>

                        <p className="truncate text-xs font-semibold text-gray-700">
                          {staff.employeeId || "N/A"}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="mb-1 text-[10px] text-gray-400">Role</p>

                        <span className="inline-flex max-w-full rounded-full bg-[#DCE7DF] px-2 py-1 text-[10px] font-semibold capitalize text-[#23483F]">
                          {staff.role}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="mb-1 text-[10px] text-gray-400">Phone</p>

                        <p className="flex min-w-0 items-center gap-1 text-xs text-gray-700">
                          <Phone
                            size={12}
                            className="shrink-0 text-[#789084]"
                          />
                          <span className="truncate">
                            {staff.phone || "N/A"}
                          </span>
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="mb-1 text-[10px] text-gray-400">
                          Joining Date
                        </p>

                        <p className="flex min-w-0 items-center gap-1 text-xs text-gray-700">
                          <CalendarDays
                            size={12}
                            className="shrink-0 text-[#789084]"
                          />
                          <span className="truncate">
                            {formatDate(staff.joiningDate)}
                          </span>
                        </p>
                      </div>

                      {staff.specialization && (
                        <div className="col-span-2 min-w-0">
                          <p className="mb-1 text-[10px] text-gray-400">
                            Specialization
                          </p>

                          <p className="break-words text-xs text-gray-700">
                            {staff.specialization}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="my-3 border-t border-[#E8EEE9]" />

                    {/* Actions */}
                    <div className="grid min-w-0 grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(staff)}
                        title="Edit Staff"
                        className="flex min-w-0 items-center justify-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-1.5 py-2 text-[10px] font-semibold text-blue-700 transition hover:bg-blue-100 sm:text-xs"
                      >
                        <Pencil size={13} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => openResetModal(staff)}
                        title="Reset Password"
                        className="flex min-w-0 items-center justify-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-1.5 py-2 text-[10px] font-semibold text-amber-700 transition hover:bg-amber-100 sm:text-xs"
                      >
                        <KeyRound size={13} />
                        Password
                      </button>

                      <button
                        type="button"
                        onClick={() => openStatusModal(staff)}
                        title={
                          staff.isActive ? "Deactivate Staff" : "Activate Staff"
                        }
                        className={`flex min-w-0 items-center justify-center gap-1 rounded-lg border px-1.5 py-2 text-[10px] font-semibold transition sm:text-xs ${
                          staff.isActive
                            ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                            : "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                        }`}
                      >
                        <Power size={13} />
                        {staff.isActive ? "Disable" : "Enable"}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex min-w-0 flex-col items-center justify-between gap-3 border-t border-gray-100 px-3 py-3 sm:flex-row sm:px-4">
                <p className="text-xs text-gray-500">
                  Page {staffPagination?.currentPage || 1} of {totalPages}
                </p>

                <div className="flex w-full items-center justify-center gap-2 sm:w-auto">
                  <button
                    type="button"
                    disabled={!staffPagination?.hasPrevPage}
                    onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                    className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={!staffPagination?.hasNextPage}
                    onClick={() => setPage((prev) => prev + 1)}
                    className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Activate / Deactivate Confirmation Modal */}
      <AnimatePresence>
        {selectedStaff && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeStatusModal}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="my-auto w-full max-w-md rounded-xl bg-white p-4 shadow-xl sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={`shrink-0 rounded-lg p-2 ${
                      selectedStaff.isActive
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    <Power size={19} />
                  </div>

                  <h2 className="text-sm font-semibold text-[#23483F] sm:text-base">
                    {selectedStaff.isActive
                      ? "Deactivate Staff"
                      : "Activate Staff"}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeStatusModal}
                  disabled={staffStatusLoading}
                  className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                >
                  <X size={17} />
                </button>
              </div>

              <p className="text-xs leading-5 text-gray-600 sm:text-sm">
                Are you sure you want to{" "}
                <strong>
                  {selectedStaff.isActive ? "deactivate" : "activate"}
                </strong>{" "}
                <strong>{selectedStaff.userName}</strong>'s account?
              </p>

              {staffStatusError && (
                <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                  {staffStatusError}
                </div>
              )}

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeStatusModal}
                  disabled={staffStatusLoading}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={staffStatusLoading}
                  className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-60 ${
                    selectedStaff.isActive
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-700 hover:bg-green-800"
                  }`}
                >
                  {staffStatusLoading ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      Updating...
                    </>
                  ) : selectedStaff.isActive ? (
                    "Deactivate"
                  ) : (
                    "Activate"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reset Password Modal */}
      <AnimatePresence>
        {resetStaff && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeResetModal}
            className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="my-auto w-full max-w-md rounded-xl bg-white p-4 shadow-xl sm:p-5"
            >
              {/* Modal Header */}
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <KeyRound size={19} />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-[#23483F] sm:text-base">
                      Reset Password
                    </h2>

                    <p className="truncate text-xs text-gray-500">
                      {resetStaff.userName}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeResetModal}
                  disabled={resetPasswordLoading}
                  className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Information */}
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="text-xs leading-5 text-amber-800">
                  This will replace the staff member's current password. They
                  must change the new password after their next login.
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-3">
                {/* New Password */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    New Password
                  </label>

                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      disabled={resetPasswordLoading || !!resetSuccess}
                      autoComplete="new-password"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 pr-10 text-xs outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF] disabled:bg-gray-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showNewPassword ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Confirm New Password
                  </label>

                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      disabled={resetPasswordLoading || !!resetSuccess}
                      autoComplete="new-password"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 pr-10 text-xs outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF] disabled:bg-gray-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-[10px] text-gray-500">
                  Password must contain at least 8 characters.
                </p>

                {/* Error Message */}
                {resetError && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                    <span>{resetError}</span>
                  </div>
                )}

                {/* Success Message */}
                {resetSuccess && (
                  <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
                    <CheckCircle size={15} className="mt-0.5 shrink-0" />
                    <span>{resetSuccess}</span>
                  </div>
                )}

                {/* Modal Buttons */}
                <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeResetModal}
                    disabled={resetPasswordLoading}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    {resetSuccess ? "Close" : "Cancel"}
                  </button>

                  {!resetSuccess && (
                    <button
                      type="submit"
                      disabled={resetPasswordLoading}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#23483F] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#476457] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {resetPasswordLoading ? (
                        <>
                          <RefreshCw size={14} className="animate-spin" />
                          Resetting...
                        </>
                      ) : (
                        <>
                          <KeyRound size={14} />
                          Reset Password
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StaffList;
