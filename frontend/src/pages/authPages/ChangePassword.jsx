import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  ArrowRight,
  Activity,
} from "lucide-react";

import { changePassword, getCurrentUser } from "../../features/auth/authSlice";

// Reusable Password Input Component
function PasswordInput({
  label,
  name,
  value,
  placeholder,
  visible,
  toggle,
  autoComplete,
  onChange,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 mb-2"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          id={name}
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          className="w-full pl-11 pr-12 py-3 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 focus:border-[#476457] focus:ring-2 focus:ring-[#476457]/10 transition"
        />

        <button
          type="button"
          onClick={toggle}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#23483F]"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

// Role-based redirect helper
const getRoleHomePath = (role) => {
  switch (role?.toLowerCase()) {
    case "admin":
    case "doctor":
      return "/dashboard";

    case "receptionist":
      return "/addpatient";

    case "accountant":
      return "/analytics";

    default:
      return null;
  }
};

const ChangePassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [formError, setFormError] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormError("");
  };

  // Show/hide individual password fields
  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // Submit change password form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    // Validate password length
    if (formData.newPassword.length < 8) {
      setFormError("New password must contain at least 8 characters.");
      return;
    }

    // Validate password confirmation
    if (formData.newPassword !== formData.confirmPassword) {
      setFormError("New password and confirm password do not match.");
      return;
    }

    try {
      // Step 1: Change password
      await dispatch(changePassword(formData)).unwrap();

      // Step 2: Get updated authenticated user
      const response = await dispatch(getCurrentUser()).unwrap();

      const user = response?.user || response?.data?.user || response?.data;

      if (!user?.role) {
        throw new Error("Unable to fetch user details.");
      }

      // Step 3: Redirect according to role
      const destination = getRoleHomePath(user.role);

      if (!destination) {
        throw new Error("Invalid user role. Please contact administrator.");
      }

      navigate(destination, { replace: true });
    } catch (err) {
      setFormError(
        typeof err === "string"
          ? err
          : err?.message || "Unable to change password. Please try again.",
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-[#F3F6F3] flex items-center justify-center p-4 relative overflow-hidden"
    >
      {/* Background decorations */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 0.6, scale: 1 }}
        transition={{ duration: 1 }}
        className="absolute -top-32 -right-32 w-96 h-96 bg-[#DCE7DF] rounded-full blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 0.5, scale: 1 }}
        transition={{ duration: 1, delay: 0.2 }}
        className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#DCE7DF] rounded-full blur-3xl"
      />

      {/* Change password card */}
      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#E5ECE6] p-7 sm:p-9"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-[#23483F] flex items-center justify-center shadow-lg shadow-[#23483F]/20">
            <Activity size={30} className="text-white" />
          </div>

          <h1 className="text-2xl font-bold text-[#23483F] mt-4">MediTrack</h1>

          <p className="text-sm text-gray-500 mt-1">Clinic Management System</p>
        </div>

        {/* Security heading */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 bg-[#DCE7DF] rounded-xl flex items-center justify-center">
            <ShieldCheck size={23} className="text-[#23483F]" />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Change Password
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              Secure your account before continuing.
            </p>
          </div>
        </div>

        {/* Information message */}
        <div className="bg-[#F3F6F3] border border-[#DCE7DF] rounded-xl p-3 mb-5">
          <p className="text-xs text-[#476457] leading-relaxed">
            You are using a temporary password. Please create a new password to
            continue using MediTrack.
          </p>
        </div>

        {/* Error message */}
        <AnimatePresence>
          {(formError || error) && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -8 }}
              className="overflow-hidden mb-5"
            >
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3">
                {formError || error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Change password form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-5"
        >
          <PasswordInput
            label="Current Password"
            name="currentPassword"
            value={formData.currentPassword}
            placeholder="Enter current password"
            visible={showPasswords.current}
            toggle={() => togglePassword("current")}
            autoComplete="current-password"
            onChange={handleChange}
          />

          <PasswordInput
            label="New Password"
            name="newPassword"
            value={formData.newPassword}
            placeholder="Enter new password"
            visible={showPasswords.new}
            toggle={() => togglePassword("new")}
            autoComplete="new-password"
            onChange={handleChange}
          />

          <PasswordInput
            label="Confirm New Password"
            name="confirmPassword"
            value={formData.confirmPassword}
            placeholder="Confirm new password"
            visible={showPasswords.confirm}
            toggle={() => togglePassword("confirm")}
            autoComplete="new-password"
            onChange={handleChange}
          />

          <p className="text-xs text-gray-400">
            Use at least 8 characters for your new password.
          </p>

          {/* Submit button */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.97 }}
            className="w-full flex items-center justify-center gap-2 bg-[#23483F] hover:bg-[#19382F] text-white py-3 rounded-xl font-medium text-sm shadow-md shadow-[#23483F]/15 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Updating Password..." : "Update Password"}

            {!loading && <ArrowRight size={18} />}
          </motion.button>
        </motion.form>

        <p className="text-center text-xs text-gray-400 mt-7">
          Your account security matters.
        </p>
      </motion.div>
    </motion.div>
  );
};

export default ChangePassword;
