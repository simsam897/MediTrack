
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
  Activity,
} from "lucide-react";

import {
  signinUser,
  getCurrentUser,
} from "../../features/auth/authSlice";

// Redirect users according to their roles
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

const Signin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    try {
      // Step 1: Sign in
      await dispatch(signinUser(formData)).unwrap();

      // Step 2: Fetch authenticated user details
      const response = await dispatch(getCurrentUser()).unwrap();

      const user =
        response?.user ||
        response?.data?.user ||
        response?.data;

      if (!user?.role) {
        throw new Error("Unable to fetch authenticated user details.");
      }

      // Step 3: Check whether password change is required
      if (user.mustChangePassword) {
        navigate("/change-password", { replace: true });
        return;
      }

      // Step 4: Redirect according to user role
      const destination = getRoleHomePath(user.role);

      if (!destination) {
        throw new Error("Invalid user role. Please contact administrator.");
      }

      navigate(destination, { replace: true });

    } catch (err) {
      setFormError(
        typeof err === "string"
          ? err
          : err?.message || "Unable to sign in. Please try again."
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

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#E5ECE6] p-7 sm:p-9"
      >
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#23483F] flex items-center justify-center shadow-lg shadow-[#23483F]/20">
            <Activity size={30} className="text-white" />
          </div>

          <h1 className="text-2xl font-bold text-[#23483F] mt-4 tracking-wide">
            MediTrack
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Clinic Management System
          </p>
        </motion.div>

        {/* Heading */}
        <div className="mb-7">
          <h2 className="text-2xl font-semibold text-gray-800">
            Welcome Back
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Sign in to access your staff account.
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

        {/* Signin form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-5"
        >
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 focus:border-[#476457] focus:ring-2 focus:ring-[#476457]/10 transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full pl-11 pr-12 py-3 border border-gray-200 rounded-xl outline-none text-sm text-gray-700 focus:border-[#476457] focus:ring-2 focus:ring-[#476457]/10 transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#23483F]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit button */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.97 }}
            className="w-full flex items-center justify-center gap-2 bg-[#23483F] hover:bg-[#19382F] text-white py-3 rounded-xl font-medium text-sm shadow-md shadow-[#23483F]/15 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : "Sign In"}

            {!loading && <ArrowRight size={18} />}
          </motion.button>
        </motion.form>

        <p className="text-center text-xs text-gray-400 mt-8">
          Secure access for authorized clinic staff.
        </p>
      </motion.div>
    </motion.div>
  );
};

export default Signin;
