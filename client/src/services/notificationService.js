

import API from "./API"; // axios instance

const notificationService = {

  // GET all notifications
  getNotifications: async () => {
    const res = await API.get("/notifications");
    return res.data;
  },

  // MARK AS READ
  markAsRead: async (id) => {
    const res = await API.put(`/notifications/read/${id}`);
    return res.data;
  },

};

export default notificationService;

