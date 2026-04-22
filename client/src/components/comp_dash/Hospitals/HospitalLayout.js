import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import HospitalSidebar from "./HospitalSidebar";
import HospitalTopbar from "./HospitalTopbar";

const HospitalLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex w-full h-screen overflow-hidden bg-gray-100">

      {/* SIDEBAR */}
      <div className={`${sidebarOpen ? "w-64" : "w-0 md:w-64"} transition-all duration-300`}>
        <HospitalSidebar isOpen={sidebarOpen} />
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">

        {/* TOPBAR */}
        <HospitalTopbar toggleSidebar={toggleSidebar} />

        {/* PAGE CONTENT */}
        <div className="p-4 md:p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default HospitalLayout;
