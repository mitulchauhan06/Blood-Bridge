import React, { useState, useEffect } from "react";
import { Bell, ChevronDown, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import socket from "../../../socket";
import { useDispatch } from "react-redux";
import { logout } from "../../../redux/features/auth/authSlice";
import notificationService from "../../../services/notificationService";

const HospitalTopbar = ({ toggleSidebar }) => {
  const [openNotifications, setOpenNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [openProfile, setOpenProfile] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    socket.removeAllListeners();
    socket.disconnect();

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    dispatch(logout());
    navigate("/login");
  };

  // 👉 FETCH OLD NOTIFICATIONS FROM API
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const data = await notificationService.getNotifications();
        setNotifications(data);
      } catch (err) {
        console.log("Error loading notifications:", err);
      }
    };

    loadNotifications();
  }, []);

  // 👉 RECEIVE LIVE NOTIFICATIONS FROM SOCKET
  useEffect(() => {
  if (!socket) return;

  const handleHospitalNotification = (data) => {
    console.log("💬 Hospital Notification:", data);

    const newNoti = {
      id: Date.now(),
      message:
        data.message ||
        (data.action === "pledge"
          ? `Organization pledged ${data.units} units`
          : `Organization rejected your request`),
      requestId: data.requestId || data.relatedRequest,
      createdAt: new Date().toISOString(),
      type: data.type || "general",
    };

    setNotifications((prev) => [newNoti, ...prev]);
  };

  // old org flow
  socket.on("hospital_notification", handleHospitalNotification);

  // new donor flow
  socket.on("new-notification", handleHospitalNotification);

  return () => {
    socket.off("hospital_notification", handleHospitalNotification);
    socket.off("new-notification", handleHospitalNotification);
  };
}, []);






  return (
    <div className="w-full bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="flex items-center justify-between px-5 py-3">

        {/* MENU BUTTON */}
        <button
          onClick={toggleSidebar}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
        >
          <Menu size={22} className="text-gray-700" />
        </button>

        <h1 className="text-xl font-bold text-red-600">BloodBridge Hospital</h1>

        <div className="flex items-center gap-6">

          {/* NOTIFICATIONS */}
          <div className="relative">
            <Bell
              size={22}
              className="text-gray-700 cursor-pointer"
              onClick={() => setOpenNotifications(!openNotifications)}
            />

           {openNotifications && (
  <div className="absolute right-0 mt-3 w-72 bg-white shadow-lg rounded-xl border p-3">
    <p className="text-gray-700 font-semibold mb-2">Notifications</p>

    {notifications.length === 0 ? (
      <p className="text-gray-500 text-sm">No new notifications</p>
    ) : (
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {notifications.map((n) => (
        <div
  key={n.id}
  className="p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 transition"
>
  <p className="font-medium">{n.message}</p>

  {n.requestId && (
    <p className="text-xs text-gray-500">
      Request ID: {n.requestId}
    </p>
  )}

  <p className="text-xs text-gray-400 mt-1">
    {new Date(n.createdAt).toLocaleString()}
  </p>
</div>
        ))}
      </div>
    )}
  </div>
)}

          </div>

          {/* PROFILE DROPDOWN */}
          <div className="relative">
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setOpenProfile(!openProfile)}
            >
              <img
                src="https://ui-avatars.com/api/?name=Hospital"
                className="w-9 h-9 rounded-full"
              />
              <ChevronDown size={18} className="text-gray-700" />
            </div>

            {openProfile && (
              <div className="absolute right-0 mt-3 bg-white shadow-xl w-40 rounded-xl border p-2">
        <button
  onClick={() => navigate("/dashboard/hospital/profile")}
  className="block w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg"
>
  Profile
</button>    
   <button
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default HospitalTopbar;
