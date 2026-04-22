// seed.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import User from "./models/userModel.js";
import Camp from "./models/campModel.js";
import Request from "./models/requestModel.js";

mongoose.connect(process.env.MONGO_URL)
  .then(async () => {
    console.log("DB connected");

    // 1️⃣ Clear existing data
    await User.deleteMany({});
    await Camp.deleteMany({});
    await Request.deleteMany({});
    console.log("Existing data cleared");

    // 2️⃣ Insert sample users
    const users = await User.insertMany([
      {
        fullName: "John Doe",
        email: "john@test.com",
        password: "123456",
        phone: "9876543210",
        address: "Mumbai, India",
        role: "donor"
      },
      {
        fullName: "Jane Smith",
        email: "jane@test.com",
        password: "123456",
        phone: "9123456780",
        address: "Pune, India",
        role: "donor"
      }
    ]);
    console.log("Sample users added");

    // 3️⃣ Insert sample camps
    const camps = await Camp.insertMany([
      {
        title: "Red Cross Blood Camp",
        location: "Mumbai",
        date: "2025-01-15",
        organizer: "Red Cross",
        description: "Annual Blood Donation Event"
      },
      {
        title: "City Hospital Blood Drive",
        location: "Pune",
        date: "2025-01-20",
        organizer: "City Hospital",
        description: "Open Blood Donation Camp"
      }
    ]);
    console.log("Sample camps added");

    // 4️⃣ Insert sample requests
    await Request.insertMany([
      {
        user: users[0]._id,
        bloodGroup: "A+",
        units: 2,
        hospital: "City Hospital",
        status: "pending"
      },
      {
        user: users[1]._id,
        bloodGroup: "B+",
        units: 3,
        hospital: "Red Cross Hospital",
        status: "pending"
      }
    ]);
    console.log("Sample requests added");

    // ✅ Exit script
    process.exit();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
