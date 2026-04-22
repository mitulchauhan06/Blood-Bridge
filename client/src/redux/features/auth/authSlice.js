



// src/redux/features/auth/authSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { getCurrentUser, userLogin, userRegister } from "./authActions";
  
const token = localStorage.getItem("token") || null;
const role = localStorage.getItem("role") || null;

const initialState = {
  loading: false,
  user: null,
  token,
  role,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.role = null;
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    },
  },
  extraReducers: (builder) => {
    // login user
    builder.addCase(userLogin.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(userLogin.fulfilled, (state, { payload }) => {
      // payload is the full data returned from backend: { success, token, user, role }
      state.loading = false;
      state.user = payload.user || null;
      state.token = payload.token || null;
      state.role = payload.role || (payload.user && payload.user.role) || null;
      // persist
      if (payload.token) localStorage.setItem("token", payload.token);
      if (state.role) localStorage.setItem("role", state.role);
    });
    builder.addCase(userLogin.rejected, (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    });

    // REGISTER
    builder.addCase(userRegister.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(userRegister.fulfilled, (state, { payload }) => {
      state.loading = false;
      // backend should return token & user & role - if it does, store them
      state.user = payload.user || null;
      state.token = payload.token || null;
      state.role = payload.role || (payload.user && payload.user.role) || null;

      if (payload.token) localStorage.setItem("token", payload.token);
      if (state.role) localStorage.setItem("role", state.role);
    });
    builder.addCase(userRegister.rejected, (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    });

    // CURRENT user
    builder.addCase(getCurrentUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(getCurrentUser.fulfilled, (state, { payload }) => {
      state.loading = false;
      state.user = payload.user || payload; // in case backend returns user directly
      // ensure role is in state/localStorage
      if (state.user && state.user.role) {
        state.role = state.user.role;
        localStorage.setItem("role", state.user.role);
      }
    });
    builder.addCase(getCurrentUser.rejected, (state, { payload }) => {
      state.loading = false;
      state.error = payload;
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice;
