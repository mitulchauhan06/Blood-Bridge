
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/v1",
});

// Attach token from localStorage automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // token stored in browser
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default API;
