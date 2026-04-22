

import API from "./API.js";

// MAP frontend label to backend field
const mapGroup = {
  "A+": "A_positive",
  "A-": "A_negative",
  "B+": "B_positive",
  "B-": "B_negative",
  "O+": "O_positive",
  "O-": "O_negative",
  "AB+": "AB_positive",
  "AB-": "AB_negative",
};

// Convert backend stock → frontend array
const convertStock = (s) => [
  { bloodGroup: "A+", units: s.A_positive },
  { bloodGroup: "A-", units: s.A_negative },
  { bloodGroup: "B+", units: s.B_positive },
  { bloodGroup: "B-", units: s.B_negative },
  { bloodGroup: "O+", units: s.O_positive },
  { bloodGroup: "O-", units: s.O_negative },
  { bloodGroup: "AB+", units: s.AB_positive },
  { bloodGroup: "AB-", units: s.AB_negative },
];

const hospitalService = {
  // ============================
  //        BLOOD STOCK
  // ============================

  getBloodStock: async () => {
    const { data } = await API.get("/bloodStock");
    return { ...data, stock: convertStock(data.stock) };
  },

  increaseStock: async (bloodGroup, amount = 1) => {
    const backendGroup = mapGroup[bloodGroup];
    const { data } = await API.put("/bloodStock/update", {
      bloodGroup: backendGroup,
      amount,
      type: "increase",
    });
    return { stock: convertStock(data) };
  },

  decreaseStock: async (bloodGroup, amount = 1) => {
    const backendGroup = mapGroup[bloodGroup];
    const { data } = await API.put("/bloodStock/update", {
      bloodGroup: backendGroup,
      amount,
      type: "decrease",
    });
    return { stock: convertStock(data) };
  },

  createStock: async () => {
    const { data } = await API.post("/bloodStock/create");
    return data;
  },

  completeDonation: async (responseId) => {
  const res = await API.put(`/hospital/donation/complete/${responseId}`);
  return res.data;
},

  getAllHospitalsStock: async () => {
    const { data } = await API.get("/bloodStock/all");
    return data;
  },

  // ============================
  //     HOSPITAL REQUESTS
  // ============================

  // Hospital creates request
  createRequest: async (payload) => {
    const { data } = await API.post("/hospital/create", payload);
    return data;
  },

 

  // Hospital marks request fulfilled
  fulfillRequest: async (requestId) => {
    const { data } = await API.post(`/hospital/${requestId}/fulfill`);
      
    return data;
  },

  getPledgedRequests: async () => {
  const { data } = await API.get("/hospital/responses");
  return data;
},

  getProfile: async () => {
    const { data } = await API.get("/hospital/profile");
    return data.data;
  },


updatePledgeStatus: async (requestId, responseId, payload) => {
  const { data } = await API.post(
    `/hospital/${requestId}/response/${responseId}`,
    payload
  );
  return data;
},





getHospitalOrgHistory: async () => {
  const res = await API.get("/hospital/history/org");
  return res.data;
},

getHospitalDonorHistory: async () => {
  const res = await API.get("/hospital/history/donor");
  return res.data;
},



getMyRequests: async () => {
  const { data } = await  API.get("/hospital/my-requests");
  return data;
},


getRequestResponses: async (requestId) => {
  const {data} = await API.get(`/hospital/request/${requestId}/donors`);
  return data;
},

updateResponse: async (responseId, action) => {
  const { data } = await API.patch(
    `/hospital/response/${responseId}`,
    { action }
  );
  return data;
},

getActiveDonations: async () => {
  const res = await API.get(
    "/hospital/active-donations"
  );
  return res.data;
},

 cancelRequest: async (requestId) => {
    try {
      const res = await API.patch(`/hospital/request/${requestId}/cancel`);
      return res.data;
    } catch (err) {
      console.error("cancelRequest error:", err);
      throw err;
    }
  },



};



export default hospitalService;
