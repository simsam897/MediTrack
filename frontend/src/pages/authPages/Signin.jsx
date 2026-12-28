import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
  Users,
  ClipboardList,
} from "lucide-react";

import { signinUser, getCurrentUser } from "../../features/auth/authSlice";

function Signin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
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
      setLoading(true);

      await dispatch(signinUser(formData)).unwrap();

      const response = await dispatch(getCurrentUser()).unwrap();

      const user = response?.user || response?.data?.user || response?.data;

      if (!user?.role) {
        throw new Error("Unable to retrieve user information.");
      }

      if (user.mustChangePassword) {
        navigate("/change-password", { replace: true });
        return;
      }

      const role = user.role.toLowerCase();

      const roleRoutes = {
        admin: "/dashboard",
        doctor: "/dashboard",
        receptionist: "/addpatient",
        accountant: "/analytics",
      };

      const redirectPath = roleRoutes[role];

      if (!redirectPath) {
        throw new Error("Your account does not have a valid role.");
      }

      navigate(redirectPath, { replace: true });
    } catch (error) {
      setFormError(
        typeof error === "string"
          ? error
          : error?.message || "Invalid email or password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#E8F0EA] px-4 py-6">
      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-5xl rounded-2xl border border-[#D3E0D6] bg-white px-6 py-7 sm:px-9 md:px-10 md:py-9"
      >
        <div className="grid grid-cols-1 items-center md:grid-cols-[1fr_1fr] md:gap-[70px]">
          {/* LEFT SECTION */}
          <div className="flex flex-col justify-center px-1 py-3 md:py-2">
            {/* Logo */}
            <Link to="/" className="mb-7 flex w-fit items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#23483F] text-white">
                <Activity size={23} />
              </div>

              <span className="text-2xl font-bold tracking-tight text-[#23483F]">
                MediTrack
              </span>
            </Link>

            {/* Heading */}
            <div className="mb-7">
              <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#EDF3EF] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#476457]">
                <ShieldCheck size={14} />
                CLINIC MANAGEMENT SYSTEM
              </span>

              <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#23483F] sm:text-4xl">
                Manage your clinic
                <br />
                <span className="text-[#789386]">with confidence.</span>
              </h1>

              <p className="mt-3 max-w-sm text-sm leading-6 text-gray-500">
                A smarter way to manage patient records, visits, and everyday
                clinic operations.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF3EF] text-[#476457]">
                  <Users size={19} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#23483F]">
                    Patient Management
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Keep patient records organized.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF3EF] text-[#476457]">
                  <ClipboardList size={19} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#23483F]">
                    Visits & Reports
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Track visits and clinic performance.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF3EF] text-[#476457]">
                  <ShieldCheck size={19} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#23483F]">
                    Secure Role Access
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Access based on your staff role.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-7 text-xs text-gray-400">
              Secure access for authorized clinic staff.
            </p>
          </div>

          {/* RIGHT SECTION */}
          <div className="mx-auto w-full max-w-[350px] px-1 py-4 md:py-2">
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-[#23483F]">
                Welcome back
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Sign in to access your account.
              </p>
            </div>

            {/* Error */}
            <AnimatePresence>
              {formError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-5 overflow-hidden"
                >
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
                    {formError}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    autoComplete="email"
                    className="w-full rounded-lg border border-gray-200 bg-[#FAFCFA] py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#476457]/10"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-gray-200 bg-[#FAFCFA] py-3 pl-11 pr-11 text-sm text-gray-700 outline-none transition focus:border-[#476457] focus:ring-2 focus:ring-[#476457]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-[#23483F]"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#23483F] py-3 text-sm font-semibold text-white transition hover:bg-[#315C4F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}

                {!loading && <ArrowRight size={17} />}
              </motion.button>
            </form>

            {/* Footer */}
            <div className="mt-7 border-t border-gray-100 pt-5 text-center">
              <p className="text-xs text-gray-400">
                Protected access for authorized personnel only.
              </p>

              <Link
                to="/"
                className="mt-3 inline-block text-sm font-medium text-[#476457] transition hover:text-[#23483F]"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Signin;
