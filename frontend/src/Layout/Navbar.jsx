import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  Menu,
  Bell,
  Search,
  UserRound,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { logoutUser } from "../features/auth/authSlice";

function Navbar({ onMenuClick }) {
  const [profileOpen, setProfileOpen] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);

  const userName = user?.userName || "User";
  const userRole = user?.role || "Staff";

  const initials = userName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();

      setProfileOpen(false);
      navigate("/signin", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#C9D8CE] bg-[#DCE7DF]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left section */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#23483F] transition hover:bg-[#C6D6CA] md:hidden"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-[#23483F]">
            Clinic Management
          </h2>
          <p className="hidden text-xs text-[#61796B] sm:block">
            Manage your clinic efficiently
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        <button className="rounded-xl p-2.5 text-[#476457] transition hover:bg-[#C6D6CA]">
          <Search size={20} />
        </button>

        <button className="relative rounded-xl p-2.5 text-[#476457] transition hover:bg-[#C6D6CA]">
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#B66A55] ring-2 ring-[#DCE7DF]" />
        </button>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-[#C6D6CA]"
          >
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#A8BFAE] bg-[#23483F] font-semibold text-white">
              {user?.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-32 truncate text-sm font-semibold text-[#23483F]">
                {userName}
              </p>
              <p className="text-xs capitalize text-[#61796B]">{userRole}</p>
            </div>

            <ChevronDown
              size={16}
              className={`hidden text-[#476457] transition sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setProfileOpen(false)}
              />

              <div className="absolute right-0 z-40 mt-3 w-56 overflow-hidden rounded-xl border border-[#DCE7DF] bg-white shadow-lg">
                <div className="border-b border-[#E5ECE7] px-4 py-3">
                  <p className="truncate text-sm font-semibold text-[#23483F]">
                    {userName}
                  </p>
                  <p className="text-xs capitalize text-gray-500">{userRole}</p>
                </div>

                {/* My Profile */}
                <Link
                  to="/my-profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#476457] transition hover:bg-[#F3F6F3]"
                >
                  <UserRound size={17} />
                  My Profile
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 border-t border-[#E5ECE7] px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
