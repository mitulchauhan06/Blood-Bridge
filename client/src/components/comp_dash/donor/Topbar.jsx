import React, { useState, useEffect } from "react";
import { Bell, Menu, User, ChevronDown } from "lucide-react";
import socket from "../../../socket";   // <-- Make sure socket.js exists
import notificationService from "../../../services/notificationService";
import { useNavigate } from "react-router-dom";


const Topbar = ({ toggleSidebar }) => {
  const [openProfile, setOpenProfile] = useState(false);
  const [openNotifications, setOpenNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
    const [loggedOut, setLoggedOut] = useState(false);

    const navigate = useNavigate();

  // Load old notifications from DB
 useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token || loggedOut) return;  // make it fully safe

  loadNotifications();

  return () => socket.off("new-notification");
}, [loggedOut]);




async function loadNotifications() {
  if (loggedOut) return;
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const res = await notificationService.getNotifications();
    setNotifications(res || []);
  } catch (err) {
    console.log("Notification fetch error:", err);
  }
}



 




  // Listen for real-time socket notifications
    useEffect(() => {
  socket.on("new-notification", async (data) => {
    console.log("🔔 Notification received:", data);

    await loadNotifications(); // always sync with DB

    const audio = new Audio("/notify.mp3");
    audio.play();
  });

  return () => {
    socket.off("new-notification");
  };
}, []);

  // unread count
const unreadCount = notifications.filter((n) => !n.isRead).length;


  const markAsRead = async (id) => {
    await notificationService.markAsRead(id);

    // update UI
   setNotifications((prev) =>
  prev.map((n) =>
    n._id === id ? { ...n, isRead: true } : n
  )
);

  };


 const handleLogout = () => {
  setLoggedOut(true);            // ❗ stop all fetching

  socket.removeAllListeners();
  socket.disconnect();

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");

  
  window.location.href = "/login"; 
};




  return (
    <div className="w-full bg-white shadow-sm border-b border-gray-200 py-3 px-4 flex items-center justify-between">

      {/* LEFT — Mobile menu */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden p-2 rounded-md hover:bg-gray-100"
      >
        <Menu className="h-6 w-6 text-gray-700" />
      </button>

      {/* CENTER — Title */}
      <h2 className="text-xl font-semibold text-gray-700 tracking-wide">
        Donor Dashboard
      </h2>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-4 relative">

        {/* NOTIFICATION BELL */}
        <div className="relative">
          <button
            onClick={() => {
              setOpenNotifications(!openNotifications);
              setOpenProfile(false);
            }}
            className="relative p-2 rounded-full hover:bg-gray-100"
          >
            <Bell className="h-6 w-6 text-gray-700" />

            {/* Count Badge */}
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {/* DROPDOWN */}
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
                        ${n.isRead ? "bg-gray-50" : "bg-red-50 border-red-200"}
                      `}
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

        {/* PROFILE DROPDOWN */}
        <div className="relative">
          <button
            onClick={() => {
              setOpenProfile(!openProfile);
              setOpenNotifications(false);
            }}
            className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-100"
          >
            <User className="h-6 w-6 text-gray-700" />
            <ChevronDown className="h-4 w-4 text-gray-700" />
          </button>

          {openProfile && (
            <div className="absolute right-0 mt-3 w-48 bg-white shadow-lg border rounded-lg py-2 z-50 border-4 border-red-500">
              <button   onClick={() => navigate("/dashboard/donor/profile")}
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
    </div>
  );
};

export default Topbar;
