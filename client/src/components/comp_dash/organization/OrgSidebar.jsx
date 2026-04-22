import { NavLink, useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";

const OrgSidebar = () => {
  const navigate = useNavigate();

  const link =
    "block px-4 py-2 rounded-lg font-medium text-gray-700 hover:bg-red-100 hover:text-red-600 transition";
  const active =
    "block px-4 py-2 rounded-lg font-medium bg-red-600 text-white shadow";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
     window.location.href = "/login";
  };

  return (
    <div className="h-full flex flex-col p-5 justify-between">
      {/* Top Section */}
      <div>
        {/* Logo */}
        <h2 className="text-2xl font-bold text-red-600 mb-8">BloodBridge</h2>

        {/* Navigation */}
        <nav className="space-y-2">
          <NavLink
            to="/dashboard/org/overview"
            className={({ isActive }) => (isActive ? active : link)}
          >
            Overview
          </NavLink>

          <NavLink
            to="/dashboard/org/profile"
            className={({ isActive }) => (isActive ? active : link)}
          >
            Profile
          </NavLink>

          <NavLink
            to="/dashboard/org/camps"
            className={({ isActive }) => (isActive ? active : link)}
          >
            Manage Camps
          </NavLink>

          <NavLink
            to="/dashboard/org/camps/create"
            className={({ isActive }) => (isActive ? active : link)}
          >
            Create Camp
          </NavLink>

          <NavLink
            to="/dashboard/org/donors"
            className={({ isActive }) => (isActive ? active : link)}
          >
            Registered Donors
          </NavLink>


          <NavLink
            to="/dashboard/org/requests"
            className={({ isActive }) => (isActive ? active : link)}
          >
            Requests
          </NavLink>

          <NavLink
            to="/dashboard/org/pledge-request"
            className={({ isActive }) => (isActive ? active : link)}
          >
           Pledge Request
          </NavLink>

          <NavLink
            to="/dashboard/org/history"
            className={({ isActive }) => (isActive ? active : link)}
          >
            history
          </NavLink>

          <NavLink
            to="/dashboard/org/analytics"
            className={({ isActive }) => (isActive ? active : link)}
          >
            Analytics
          </NavLink>
        </nav>
      </div>

      {/* 🔥 Logout Button (Bottom) */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 px-4 py-2 mt-6 rounded-lg font-medium text-red-600 hover:bg-red-100 transition"
      >
        <FiLogOut size={20} />
        Logout
      </button>
    </div>
  );
};

export default OrgSidebar;
