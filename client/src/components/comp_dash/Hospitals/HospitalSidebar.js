import React from "react";
import {
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  Users,
  Database,
  MailSearch,
  History,
  
   
} from "lucide-react";
import { FiLogOut } from "react-icons/fi";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import socket from "../../../socket";
import { logout } from "../../../redux/features/auth/authSlice";

const HospitalSidebar = ({ isOpen }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // FINAL FEATURES LIST
  const links = [
    { name: "Overview", path: "/dashboard/hospital", icon: <LayoutDashboard /> },
    { name: "Donors", path: "/dashboard/hospital/ActiveDonation", icon: <Users /> },
    { name: "Blood Stock", path: "/dashboard/hospital/stock", icon: <Database /> },
    { name: "My Request", path: "/dashboard/hospital/my-request", icon: <Database /> },
    
    { name: "Request Blood", path: "/dashboard/hospital/request-blood", icon: <MailSearch /> },
    { name: "Responses", path: "/dashboard/hospital/responses", icon: <ClipboardList /> },
    { name: "Analytics", path: "/dashboard/hospital/analytics", icon: <BarChart3 /> },
        { name: "History", path: "/dashboard/hospital/history", icon: < History/> },
  ];

  const handleLogout = () => {
    socket.removeAllListeners();
    socket.disconnect();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    dispatch(logout());
    navigate("/login");
  };

  return (
    <div
      className={`fixed md:relative top-0 left-0 h-screen bg-white border-r shadow-sm flex flex-col
      transition-all duration-300 z-30
      ${isOpen ? "w-64" : "w-0 md:w-64"}
    `}
    >

      {/* Logo */}
      <div className="p-5 flex items-center gap-3 text-red-600 font-bold text-2xl border-b">
        <img src="/logo.png" alt="logo" className="w-10 h-10 object-contain" />
        BloodBridge
      </div>

      {/* NAV LINKS */}
      <nav className="px-3 py-4 space-y-2 flex-1 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition 
              ${isActive ? "bg-red-600 text-white" : "text-gray-700 hover:bg-gray-100"}`
            }
          >
            {link.icon}
            {link.name}
          </NavLink>
        ))}
      </nav>

      {/* LOGOUT AT BOTTOM */}
      <div className="p-4 border-t">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-3 rounded-lg w-full font-medium 
          text-red-600 hover:bg-red-100 transition"
        >
          <FiLogOut size={20} />
          Logout
        </button>
      </div>

    </div>
  );
};

export default HospitalSidebar;

