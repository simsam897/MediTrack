import { Menu, Bell, Search } from "lucide-react";

function Navbar({ onMenuClick }) {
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

        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A8BFAE] bg-[#23483F] font-semibold text-white">
          A
        </div>
      </div>
    </header>
  );
}

export default Navbar;
