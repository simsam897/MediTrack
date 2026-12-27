import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  LayoutDashboard,
  Users,
  ClipboardList,
  ChartNoAxesCombined,
  FileText,
  Activity,
  X,
  UserPlus,
  UserCog,
} from "lucide-react";

// Navigation links with role permissions
const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "doctor"],
  },
  {
    name: "Patients",
    path: "/patients",
    icon: Users,
    roles: ["admin", "doctor"],
  },
  {
    name: "Add Patient",
    path: "/addpatient",
    icon: UserPlus,
    roles: ["admin", "doctor", "receptionist"],
  },
  {
    name: "Visits",
    path: "/visits",
    icon: ClipboardList,
    roles: ["admin", "doctor"],
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: ChartNoAxesCombined,
    roles: ["admin", "doctor", "accountant"],
  },
  {
    name: "Reports",
    path: "/reports",
    icon: FileText,
    roles: ["admin", "accountant"],
  },
  {
    name: "Staff Management",
    path: "/staff",
    icon: UserCog,
    roles: ["admin"],
  },
];

function Sidebar({ isOpen, onClose }) {
  const auth = useSelector((state) => state.auth);

  // Get authenticated user from Redux
  const currentUser =
    auth?.user?.data ||
    auth?.user?.user ||
    auth?.user ||
    auth?.currentUser?.data ||
    auth?.currentUser ||
    null;

  // Normalize role to lowercase
  const userRole = currentUser?.role?.toLowerCase();

  // Filter navigation links according to role
  const filteredNavigation = navigation.filter((item) =>
    item.roles.includes(userRole),
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64
        flex-col bg-[#23483F] text-white shadow-xl
        transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#A8BFAE] p-2 text-[#23483F]">
              <Activity size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">MediTrack</h1>

              <p className="text-[10px] tracking-widest text-[#B8CEC0]">
                CLINIC MANAGEMENT
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-[#DCE7DF] hover:text-white md:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-5 px-3 text-[11px] font-semibold uppercase tracking-[2px] text-[#A8BFAE]">
            Main Menu
          </p>

          <div className="space-y-2">
            {filteredNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-4 py-3
                    text-sm font-medium transition-all duration-200
                    ${
                      isActive
                        ? "bg-[#DCE7DF] text-[#23483F] shadow-md"
                        : "text-[#D0DDD4] hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <Icon
                    size={19}
                    className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                  />

                  {item.name}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Bottom section */}
        <div className="border-t border-white/10 p-5">
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs font-medium text-[#DCE7DF]">MediTrack</p>

            <p className="mt-1 text-[10px] text-[#A8BFAE]">
              Patient Management System
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
