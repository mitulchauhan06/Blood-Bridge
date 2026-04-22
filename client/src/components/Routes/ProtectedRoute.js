


// src/components/Routes/ProtectedRoute.jsx
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUser } from "../../redux/features/auth/authActions";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role: requiredRole }) => {
  const dispatch = useDispatch();
  const { token, user, loading, role } = useSelector((state) => state.auth);

  useEffect(() => {
    // If token exists but user not loaded, fetch user
    if (token && !user) {
      dispatch(getCurrentUser());
    }
  }, [token, user, dispatch]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // while loading profile, show null or loading UI
  if (loading && !user) return null;

  // role-based protection if requiredRole prop provided
  if (requiredRole && (role || (user && user.role)) !== requiredRole) {
    // optionally navigate to "not authorized" page or to root
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
