

import { io } from "socket.io-client";

// Get logged-in user ID from localStorage or wherever you store it
const loggedInUserId = localStorage.getItem("userId");

// Create socket connection
const socket = io("http://localhost:5000", {
  query: {  userId: loggedInUserId,
    role: localStorage.getItem("role") }, // Important for private notifications
  transports: ["websocket"],
  withCredentials: true,
});

export default socket; 




