import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "motion/react";
import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  BriefcaseBusiness,
  IdCard,
  ShieldCheck,
  UserCheck,
  RefreshCw,
  VenusAndMars,
  Building2,
} from "lucide-react";

import { getMyProfile } from "../../features/auth/authSlice";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const DetailItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 rounded-xl border border-[#E1E9E3] bg-white p-4">
    <div className="rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
      <Icon size={19} />
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-[#23483F]">
        {value || "Not available"}
      </p>
    </div>
  </div>
);

const SectionTitle = ({ icon: Icon, title }) => (
  <div className="mb-4 flex items-center gap-2">
    <div className="rounded-lg bg-[#DCE7DF] p-2 text-[#23483F]">
      <Icon size={18} />
    </div>
    <h2 className="text-base font-semibold text-[#23483F]">{title}</h2>
  </div>
);

const MyProfile = () => {
  const dispatch = useDispatch();

  const { myProfile, myProfileLoading, myProfileError } = useSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    dispatch(getMyProfile());
  }, [dispatch]);

  // Loading state
  if (myProfileLoading && !myProfile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={32}
            className="mx-auto animate-spin text-[#476457]"
          />
          <p className="mt-3 text-sm text-gray-500">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (myProfileError && !myProfile) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <UserRound size={26} />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-gray-800">
            Unable to load profile
          </h2>

          <p className="mt-2 text-sm text-gray-500">{myProfileError}</p>

          <button
            onClick={() => dispatch(getMyProfile())}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#23483F] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#476457]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!myProfile) return null;

  const fullAddress = [
    myProfile.address,
    myProfile.city,
    myProfile.state,
    myProfile.pinCode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto w-full max-w-6xl space-y-6 pb-8"
    >
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#23483F] sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View your personal and professional information.
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE7DF] bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-[#23483F] to-[#476457]" />

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end">
              {myProfile.profilePicture ? (
                <img
                  src={myProfile.profilePicture}
                  alt="Profile"
                  className="h-24 w-24 rounded-2xl border-4 border-white bg-white object-cover shadow-md"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-[#DCE7DF] text-[#23483F] shadow-md">
                  <UserRound size={42} />
                </div>
              )}

              <div className="pb-1">
                <h2 className="text-xl font-bold text-[#23483F]">
                  {myProfile.userName}
                </h2>
                <p className="mt-1 text-sm capitalize text-gray-500">
                  {myProfile.role}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 sm:pb-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE7DF] px-3 py-1.5 text-xs font-semibold capitalize text-[#23483F]">
                <ShieldCheck size={14} />
                {myProfile.role}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  myProfile.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                <UserCheck size={14} />
                {myProfile.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <section className="rounded-2xl border border-[#DCE7DF] bg-[#F3F6F3] p-5 sm:p-6">
        <SectionTitle icon={UserRound} title="Personal Information" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            icon={UserRound}
            label="Full Name"
            value={myProfile.userName}
          />

          <DetailItem
            icon={Mail}
            label="Email Address"
            value={myProfile.email}
          />

          <DetailItem
            icon={Phone}
            label="Phone Number"
            value={myProfile.phone}
          />

          <DetailItem
            icon={CalendarDays}
            label="Date of Birth"
            value={formatDate(myProfile.dateOfBirth)}
          />

          <DetailItem
            icon={VenusAndMars}
            label="Gender"
            value={myProfile.gender}
          />
        </div>
      </section>

      {/* Employment Information */}
      <section className="rounded-2xl border border-[#DCE7DF] bg-[#F3F6F3] p-5 sm:p-6">
        <SectionTitle icon={BriefcaseBusiness} title="Employment Information" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            icon={IdCard}
            label="Employee ID"
            value={myProfile.employeeId}
          />

          <DetailItem icon={ShieldCheck} label="Role" value={myProfile.role} />

          {myProfile.role === "doctor" && (
            <DetailItem
              icon={BriefcaseBusiness}
              label="Specialization"
              value={myProfile.specialization}
            />
          )}

          <DetailItem
            icon={CalendarDays}
            label="Joining Date"
            value={formatDate(myProfile.joiningDate)}
          />
        </div>
      </section>

      {/* Address Information */}
      <section className="rounded-2xl border border-[#DCE7DF] bg-[#F3F6F3] p-5 sm:p-6">
        <SectionTitle icon={MapPin} title="Address Information" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailItem
            icon={MapPin}
            label="Complete Address"
            value={fullAddress}
          />

          <DetailItem icon={Building2} label="City" value={myProfile.city} />
        </div>
      </section>

      {/* Read-only Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#DCE7DF] bg-white p-4">
        <ShieldCheck className="mt-0.5 shrink-0 text-[#476457]" size={20} />
        <div>
          <p className="text-sm font-semibold text-[#23483F]">
            Profile Information
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-500">
            Your profile information is currently read-only. Please contact the
            administrator if any of your details need to be updated.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default MyProfile;
