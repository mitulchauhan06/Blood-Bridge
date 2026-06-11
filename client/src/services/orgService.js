
import axios from "./API.js";

const organizationService = {
  // ---------------- PROFILE ----------------
  getProfile: async () => {
    const { data } = await axios.get("/org/profile");
    return data;
  },

  updateProfile: async (profileData) => {
    const { data } = await axios.put("/org/profile", profileData);
    return data;
  },

  // ---------------- CAMPS ----------------
  getCamps: async () => {
    const { data } = await axios.get("/camps/mine");
    return data;
  },

  createCamp: async (campData) => {
    const { data } = await axios.post("/camps/create", campData);
    return data;
  },

  updateCamp: async (campId, updatedData) => {
    const { data } = await axios.put(`/camps/${campId}`, updatedData);
    return data;
  },

  deleteCamp: async (campId) => {
    const { data } = await axios.delete(`/camps/${campId}`);
    return data;
  },

  // ---------------- DONORS / ANALYTICS ----------------
  getDonors: async () => {
    const { data } = await axios.get("/org/donors");
    return data;
  },

  getAnalytics: async () => {
    const { data } = await axios.get("/org/analytics");
    return data;
  },

  // ---------------- REGISTRATIONS ----------------
  getRegistrations: async (campId) => {
    const { data } = await axios.get(`/org/camps/${campId}/registrations`);
    return data;
  },

  approveRegistration: async (id) => {
    const { data } = await axios.put(`/org/registrations/${id}/approve`);
    return data;
  },

  rejectRegistration: async (id) => {
    const { data } = await axios.put(`/org/registrations/${id}/reject`);
    return data;
  },

  markAsDonated: async (id, data) => {
    const res = await axios.put(`/org/registrations/${id}/donated`, data);
    return res.data;
  },

  // ---------------- HOSPITAL REQUESTS (ORG SIDE) ----------------



  // Respond to a hospital request
  respondToRequest: async (requestId, payload) => {
    const { data } = await axios.post(`/hospital/${requestId}/respond`, payload);
    return data;
  },

  // GET OPEN hospital requests
  getOrgRequests: async () => {
    const { data } = await axios.get("/org/requests");
    return data;
  },

  // GET pledged + approved requests
  listPledgedRequests: async () => {
    const { data } = await axios.get("/org/pledged-requests");
    return data;
  },

  // GET rejected + fulfilled requests (history)
  listRejectedRequests: async () => {
    const { data } = await axios.get("/org/history");
    return data;
  },

  // ---------------- HISTORY / ARCHIVE ----------------
  deleteHistory: async (requestId) => {
    const res = await axios.delete(`/org/history/${requestId}`);
    return res.data;
  },

   


};


export default organizationService;
