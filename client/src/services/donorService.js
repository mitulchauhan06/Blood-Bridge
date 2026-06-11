



import axios from "./API.js"; // using shared axios instance

const donorService = {

  // 1. Get All Camps
  getCamps: async () => {
    const { data } = await axios.get("/donor/camps");
    return data;
  },

  // 2. Get Single Camp
  getCampById: async (campId) => {
    const { data } = await axios.get(`/donor/camps/${campId}`);
    return data;
  },


  getMyRegistrations: async () => {
  const { data } = await axios.get("/donor/my-registrations");
  return data;
},

  // 3. Register Donation Request
registerForCamp: async (campId) => {
  const { data } = await axios.post(`/donor/camps/${campId}/register`);
  return data;
},


respondToRequest: async (requestId, { units, note }) => {
  console.log("Responding to request:", requestId, "with units:", units, "and note:", note);
  const { data } = await axios.post(`/donor/respond/${requestId}`, { units, note });
  return data;
},


  // 4. Save Camp
  saveCamp: async (campId) => {
    const { data } = await axios.post(`/donor/camps/${campId}/save`);
    return data;
  },

  // 5. Get Donation Requests
    getEmergencyRequests: async () => {
  const { data } = await axios.get("/donor/requests");
  return data;
},

  // 6. Create Donation Request (Old version)
  sendDonationRequest: async (campId) => {
    const { data } = await axios.post("/donor/request", { campId });

    return data;
  },

  // 7. Get Donor Profile
  getProfile: async () => {
    const { data } = await axios.get("/donor/profile");
    return data;
  },

  // 8. Update Donor Profile
  updateProfile: async (profileData) => {
    const { data } = await axios.put("/donor/profile", profileData);
    return data;
  },

 checkRegistration: async (campId) => {
    const { data } = await axios.get(`/donor/camps/${campId}/check`);
    return data; // { success: true, registered: true/false }
  },



   getMyDonations: async () => {
  const { data } = await axios.get("/donor/my"); // ✅ correct route
  return data.donations; // ✅ return the actual array
},


  getMyResponses: async () => {
    const res = await axios.get("/donor/responses/my");
    return res.data;
  },


  getOverview: async () => {
    const { data} = await axios.get("/donor/overview");
    return data;
  }


};

export default donorService;
