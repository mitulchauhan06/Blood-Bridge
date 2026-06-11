// client/src/components/dashboards/donor/Sidebar.jsx
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { GiBandageRoll } from "react-icons/gi";
import socket from "../../../socket";

const links = [
  { to: "/dashboard/donor", label: "Overview" },
  { to: "/dashboard/donor/donations", label: "My Donations" },
    { to: "/dashboard/donor/my-camp-registrations" , label: "My camp registrations"},
  {to: "/dashboard/donor/my-responses" , label: "My Responses"},
  { to: "/dashboard/donor/camps", label: "Camps" },
  { to: "/dashboard/donor/requests", label: "Requests" },
  { to: "/dashboard/donor/profile", label: "Profile" },
  { to : "/dashboard/donor/history", label: "History"},

];

export default function Sidebar() {
  const navigate = useNavigate();

   const handleLogout = () => {
  socket.removeAllListeners();
  socket.disconnect();

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");

  window.location.href = "/login";  // hard redirect to avoid leftover UI
};


  return (
    <aside className="w-64 bg-white border-r h-screen p-4 sticky top-0">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-md" style={{ backgroundColor: "#DC2626", color: "#fff" }}>
         <GiBandageRoll size={24} />  
        </div>
        <div>
          <h2 className="font-bold text-lg" style={{ color: "#DC2626" }}>
            BloodBridge
          </h2>
          <p className="text-xs text-gray-500 -mt-1">Donate • Save • Connect</p>
        </div>
      </div>

      <nav className="flex flex-col gap-2">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `px-3 py-2 rounded-md flex items-center justify-between ${
                isActive ? "bg-red-50 text-red-600" : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <span className="capitalize">{l.label}</span>
          </NavLink>
        ))}

        <div className="mt-4 border-t pt-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white"
          >
            Logout
          </button>
        </div>
      </nav>
    </aside>
  );
}
