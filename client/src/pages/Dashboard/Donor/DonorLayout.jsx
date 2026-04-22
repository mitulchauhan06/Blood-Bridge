import React, { useState } from "react";
import Sidebar from "../../../components/comp_dash/donor/Sidebar";
import Topbar from "../../../components/comp_dash/donor/Topbar";
import { Outlet } from "react-router-dom";

export default function DonorLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">

      {/* ----------- Mobile Sidebar Overlay ----------- */}
      <div
        className={`fixed inset-0 bg-black/40 z-40 lg:hidden transition-opacity ${
          isSidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={toggleSidebar}
      ></div>

      {/* ----------- Sidebar ----------- */}
      <aside
        className={`
          fixed z-50 top-0 left-0 h-full bg-white border-r shadow-md
          transform transition-transform duration-300
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:block
          w-64
        `}
      >
        <Sidebar />
      </aside>

      {/* ----------- Main Content ----------- */}
      <div className="flex-1 flex flex-col bg-gray-100 overflow-auto">
        <Topbar toggleSidebar={toggleSidebar} />

        <div className="p-4 sm:p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
