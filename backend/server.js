


import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import colors from "colors";
import morgan from "morgan";
import cors from "cors";
import http from "http"; // ✅ REQUIRED FOR SOCKET.IO
// import { Server } from "socket.io";
import { initSocket } from "./socket/socket.js";

import donorRoutes from "./routes/donorRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orgRoutes from "./routes/orgRoutes.js";
import campRoutes from "./routes/campRoutes.js";
import bloodStockRoutes from "./routes/bloodStockRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import hospitalRoutes from "./routes/HospitalRoutes.js";

// dotenv config
dotenv.config();

// DB connect
connectDB();

// app
const app = express();

app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// middlewares
app.use(express.json());

app.use(
  cors({
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.options("*", cors());
app.use(morgan("dev"));

// routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/donor", donorRoutes);
app.use("/api/v1/org", orgRoutes);
app.use("/api/v1/camps", campRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/bloodStock", bloodStockRoutes);
app.use("/api/v1/hospital", hospitalRoutes);



// -------------------------
//  ✅ CREATE HTTP SERVER FIRST
// -------------------------


const server = http.createServer(app);

// 🔥 USE YOUR CUSTOM SOCKET FILE
const io = initSocket(server);

// optional (if needed)
global.io = io;


// -------------------------
//  ✅ START SERVER
// -------------------------
const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("Blood Bank API is running...");
});

// ❗ IMPORTANT → use server.listen instead of app.listen
server.listen(PORT, () => {
  console.log(
    `Node Server Running In ${process.env.DEV_MODE} Mode On Port ${PORT}`
      .bgBlue.white
  );
});
