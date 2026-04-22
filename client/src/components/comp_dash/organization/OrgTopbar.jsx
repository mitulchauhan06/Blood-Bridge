




import React, { useState, useEffect } from "react";
import { Bell, ChevronDown, Menu } from "lucide-react";
import socket from "../../../socket"; 
import notificationService from "../../../services/notificationService";
import { useNavigate } from "react-router-dom";

const OrgTopbar = ({ toggleSidebar }) => {
  const [openNotifications, setOpenNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [openProfile, setOpenProfile] = useState(false);

  const navigate = useNavigate();

  // Load existing notifications
  useEffect(() => {
    loadNotifications();

    return () => socket.off("new-notification");
  }, []);

  async function loadNotifications() {
    try {
      const res = await notificationService.getNotifications();
      setNotifications(res || []);
    } catch (err) {
      console.log("ORG Notification Fetch Failed:", err);
    }
  }

  // Listen for socket notifications
  useEffect(() => {
    socket.on("new-notification", (data) => {
      console.log("ORG Notification Received:", data);

      setNotifications((prev) => [data, ...prev]);
    });

    return () => socket.off("new-notification");
  }, []);

  // unread count
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = async (id) => {
    await notificationService.markAsRead(id);

    setNotifications((prev) =>
      prev.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      )
    );
  };

  const handleLogout = () => {
    socket.removeAllListeners();
    socket.disconnect();

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    window.location.href = "/login";
  };

  return (
    <header className="bg-white shadow px-6 py-4 flex justify-between items-center sticky top-0 z-20">

      {/* Hamburger for mobile */}
      <button className="lg:hidden text-gray-700 text-2xl" onClick={toggleSidebar}>
        <Menu />
      </button>

      <h1 className="text-xl font-semibold text-gray-700">Organization Dashboard</h1>

      <div className="flex items-center gap-6 relative">

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setOpenNotifications(!openNotifications);
              setOpenProfile(false);
            }}
            className="relative p-2 rounded-full hover:bg-gray-100"
          >
            <Bell className="h-6 w-6 text-gray-700" />

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {openNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white border shadow-lg rounded-lg py-3 z-30">
              <h3 className="font-semibold text-gray-700 px-4 mb-2">
                Notifications
              </h3>

              <div className="max-h-72 overflow-y-auto px-2">
                {notifications.length === 0 ? (
                  <p className="text-gray-500 text-sm px-4 py-2">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      onClick={() => markAsRead(n._id)}
                      className={`p-3 mb-2 rounded-lg cursor-pointer border 
                        ${n.isRead ? "bg-gray-50" : "bg-red-50 border-red-200"}`}
                    >
                      <p className="text-sm text-gray-700">{n.message}</p>
                      <span className="text-xs text-gray-500">
                        {new Date(n.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* PROFILE SECTION */}
        <div className="relative">
          <button
            onClick={() => {
              setOpenProfile(!openProfile);
              setOpenNotifications(false);
            }}
            className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md"
          >
            <img
              src="https://ui-avatars.com/api/?name=ORG&background=dc2626&color=fff"
              alt="avatar"
              className="w-10 h-10 rounded-full shadow"
            />
            <ChevronDown className="h-4 w-4 text-gray-700" />
          </button>

          {openProfile && (
            <div className="absolute right-0 mt-3 w-48 bg-white border shadow-lg rounded-lg py-2 z-40">
              <button 
              onClick= {() => navigate("/dashboard/org/profile")}
              setOpenProfile = {false}
              className="w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-700">
                My Profile
              </button>

              <button className="w-full text-left px-4 py-2 hover:bg-gray-100 text-gray-700">
                Settings
              </button>

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default OrgTopbar;
