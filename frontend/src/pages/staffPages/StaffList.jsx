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

  // Activate / Deactivate modal state
  const [selectedStaff, setSelectedStaff] = useState(null);

  // Reset password modal states
  const [resetStaff, setResetStaff] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");

  // Fetch staff whenever filters or page change
  useEffect(() => {
    const filters = {
      page,
      limit,
    };

    if (appliedSearch.trim()) {
      filters.search = appliedSearch.trim();
    }

    if (role) {
      filters.role = role;
    }

    if (status) {
      filters.isActive = status;
    }

    dispatch(getAllStaff(filters));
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

    dispatch(getAllStaff(filters));
  };

  // Edit staff
  const handleEdit = (staff) => {
    navigate(`/staff/${staff._id}/edit`);
  };

  // Open activate / deactivate modal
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

      // Refresh list because staff may no longer match
      // the currently selected status filter.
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

      await dispatch(getAllStaff(filters)).unwrap();
    } catch (error) {
      // Redux stores the error in staffStatusError.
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
    <div className="min-h-screen space-y-6 bg-[#F3F6F3] p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
            Staff Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage staff members, account status and passwords.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/staff/create")}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#476457]"
        >
          <Plus size={18} />
          Add New Staff
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Staff</p>

              <h2 className="mt-2 text-2xl font-bold text-[#23483F]">
                {totalStaff}
              </h2>
            </div>

            <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Current Page</p>

              <h2 className="mt-2 text-2xl font-bold text-[#23483F]">
                {staffPagination?.currentPage || 1}
              </h2>
            </div>

            <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
              <Briefcase size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE7DF] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Pages</p>

              <h2 className="mt-2 text-2xl font-bold text-[#23483F]">
                {totalPages}
              </h2>
            </div>

            <div className="rounded-xl bg-[#DCE7DF] p-3 text-[#23483F]">
              <CalendarDays size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-[#DCE7DF] bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-[#476457]" />

          <h2 className="font-semibold text-[#23483F]">Search and Filters</h2>
        </div>

        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4"
        >
          {/* Search */}
          <div className="relative xl:col-span-2">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email or employee ID..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF]"
            />
          </div>

          {/* Role */}
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#476457]"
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
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#476457]"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          {/* Buttons */}
          <div className="flex flex-wrap gap-2 md:col-span-2 xl:col-span-4">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#23483F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#476457] sm:flex-none"
            >
              <Search size={17} />
              Search
            </button>

            <button
              type="button"
              onClick={handleClearFilters}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 sm:flex-none"
            >
              <X size={17} />
              Clear Filters
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={staffListLoading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#DCE7DF] px-5 py-3 text-sm font-medium text-[#23483F] transition hover:bg-[#F3F6F3] disabled:opacity-50 sm:flex-none"
            >
              <RefreshCw
                size={17}
                className={staffListLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </form>
      </div>

      {/* Staff Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE7DF] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div>
            <h2 className="font-semibold text-[#23483F]">Staff Members</h2>

            <p className="mt-1 text-xs text-gray-500">
              Showing {staffList.length} staff members on this page
            </p>
          </div>

          <Users size={21} className="text-[#476457]" />
        </div>

        {staffListLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <RefreshCw size={28} className="animate-spin text-[#476457]" />

            <p className="text-sm text-gray-500">Loading staff members...</p>
          </div>
        ) : staffListError ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertTriangle size={30} className="text-red-500" />

            <p className="text-sm text-red-600">{staffListError}</p>

            <button
              type="button"
              onClick={handleRefresh}
              className="rounded-lg bg-[#23483F] px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : staffList.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <Users size={35} className="text-gray-300" />

            <h3 className="font-semibold text-gray-700">No Staff Found</h3>

            <p className="text-sm text-gray-500">
              No staff members match your current search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-[#F3F6F3]">
                <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-4">Staff Member</th>
                  <th className="px-5 py-4">Employee ID</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Joining Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {staffList.map((staff) => (
                  <tr key={staff._id} className="transition hover:bg-[#F8FAF8]">
                    {/* Staff details */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {staff.profilePicture ? (
                          <img
                            src={staff.profilePicture}
                            alt={staff.userName}
                            className="h-11 w-11 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DCE7DF] text-[#23483F]">
                            <UserRound size={21} />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-gray-800">
                            {staff.userName}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                            <Mail size={12} />
                            {staff.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Employee ID */}
                    <td className="px-5 py-4">
                      <span className="text-sm font-medium text-gray-700">
                        {staff.employeeId || "N/A"}
                      </span>
                    </td>

                    {/* Role */}
                    <td className="px-5 py-4">
                      <div>
                        <span className="inline-flex rounded-full bg-[#DCE7DF] px-3 py-1 text-xs font-medium capitalize text-[#23483F]">
                          {staff.role}
                        </span>

                        {staff.specialization && (
                          <p className="mt-1 text-xs text-gray-500">
                            {staff.specialization}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone size={14} />
                        {staff.phone || "N/A"}
                      </div>
                    </td>

                    {/* Joining Date */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-600">
                        {formatDate(staff.joiningDate)}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          staff.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {staff.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* Edit */}
                        <button
                          type="button"
                          onClick={() => handleEdit(staff)}
                          title="Edit Staff"
                          className="rounded-lg p-2 text-blue-700 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        {/* Reset Password */}
                        <button
                          type="button"
                          onClick={() => openResetModal(staff)}
                          title="Reset Password"
                          className="rounded-lg p-2 text-amber-700 transition hover:bg-amber-50"
                        >
                          <KeyRound size={17} />
                        </button>

                        {/* Activate / Deactivate */}
                        <button
                          type="button"
                          onClick={() => openStatusModal(staff)}
                          title={
                            staff.isActive
                              ? "Deactivate Staff"
                              : "Activate Staff"
                          }
                          className={`rounded-lg p-2 transition ${
                            staff.isActive
                              ? "text-red-600 hover:bg-red-50"
                              : "text-green-700 hover:bg-green-50"
                          }`}
                        >
                          <Power size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!staffListLoading && staffList.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
            <p className="text-sm text-gray-500">
              Page {staffPagination?.currentPage || 1} of {totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!staffPagination?.hasPrevPage}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                type="button"
                disabled={!staffPagination?.hasNextPage}
                onClick={() => setPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Activate / Deactivate Confirmation Modal */}
      <AnimatePresence>
        {selectedStaff && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeStatusModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`rounded-xl p-3 ${
                      selectedStaff.isActive
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    <Power size={22} />
                  </div>

                  <h2 className="text-lg font-semibold text-[#23483F]">
                    {selectedStaff.isActive
                      ? "Deactivate Staff"
                      : "Activate Staff"}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeStatusModal}
                  disabled={staffStatusLoading}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              <p className="text-sm leading-6 text-gray-600">
                Are you sure you want to{" "}
                <strong>
                  {selectedStaff.isActive ? "deactivate" : "activate"}
                </strong>{" "}
                <strong>{selectedStaff.userName}</strong>'s account?
              </p>

              {staffStatusError && (
                <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {staffStatusError}
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeStatusModal}
                  disabled={staffStatusLoading}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleStatusUpdate}
                  disabled={staffStatusLoading}
                  className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60 ${
                    selectedStaff.isActive
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-700 hover:bg-green-800"
                  }`}
                >
                  {staffStatusLoading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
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
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            >
              {/* Modal Header */}
              <div className="mb-5 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <KeyRound size={22} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-[#23483F]">
                      Reset Password
                    </h2>

                    <p className="text-sm text-gray-500">
                      {resetStaff.userName}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeResetModal}
                  disabled={resetPasswordLoading}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              {/* Information */}
              <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-sm leading-5 text-amber-800">
                  This will replace the staff member's current password. They
                  must change the new password after their next login.
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* New Password */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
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
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-11 text-sm outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF] disabled:bg-gray-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showNewPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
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
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-11 text-sm outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#DCE7DF] disabled:bg-gray-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-gray-500">
                  Password must contain at least 8 characters.
                </p>

                {/* Error Message */}
                {resetError && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertTriangle size={17} className="mt-0.5 shrink-0" />
                    <span>{resetError}</span>
                  </div>
                )}

                {/* Success Message */}
                {resetSuccess && (
                  <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                    <CheckCircle size={17} className="mt-0.5 shrink-0" />
                    <span>{resetSuccess}</span>
                  </div>
                )}

                {/* Modal Buttons */}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeResetModal}
                    disabled={resetPasswordLoading}
                    className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                  >
                    {resetSuccess ? "Close" : "Cancel"}
                  </button>

                  {!resetSuccess && (
                    <button
                      type="submit"
                      disabled={resetPasswordLoading}
                      className="flex items-center gap-2 rounded-xl bg-[#23483F] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#476457] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {resetPasswordLoading ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          Resetting...
                        </>
                      ) : (
                        <>
                          <KeyRound size={16} />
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
