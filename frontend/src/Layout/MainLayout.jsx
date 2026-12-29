import { useState } from "react";
import { Outlet } from "react-router-dom";
import { motion } from "motion/react";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const openSidebar = () => setIsSidebarOpen(true);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="flex min-h-screen w-full min-w-0 overflow-x-hidden bg-slate-50">
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      {/* Main Content */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col md:ml-64">
        {/* Navbar */}
        <Navbar onMenuClick={openSidebar} />

        {/* Page Content */}
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="min-w-0 flex-1 overflow-x-hidden p-3 sm:p-4 lg:p-5 xl:p-6"
        >
          <div className="mx-auto w-full min-w-0 max-w-[1400px]">
            <Outlet />
          </div>
        </motion.main>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}

export default MainLayout;
