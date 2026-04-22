


// src/components/Routes/PublicRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const PublicRoute = ({ children }) => {
  const { token, role } = useSelector((state) => state.auth);
  const fallbackRole = role || localStorage.getItem("role");

  if (token) {
    if (fallbackRole === "admin") return <Navigate to="/admin" replace />;
    if (fallbackRole === "donor") return <Navigate to="/dashboard/donor" replace />;
    if (fallbackRole === "hospital") return <Navigate to="/hospital" replace />;
    if (fallbackRole === "organization") return <Navigate to="/dashboard/org" replace />;
    // default fallback
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PublicRoute;


