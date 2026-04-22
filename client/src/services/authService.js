

import axios from "./API.js"; // using shared axios instance

const authService = {

  login: async ({ email, password, role }) => {
    const { data } = await axios.post("/auth/login", { email, password, role });
    localStorage.setItem("token", data.token);
    return data.user;
  },

  register: async (userData) => {
    const { data } = await axios.post("/auth/register", userData);
    localStorage.setItem("token", data.token);
    return data.user;
  },

  getCurrentUser: async () => {
    const { data } = await axios.get("/auth/me");
    return data.user;
  },

  updateProfile: async (profileData) => {
    const { data } = await axios.put("/auth/profile", profileData);
    return data.user;
  },
};

export default authService;
