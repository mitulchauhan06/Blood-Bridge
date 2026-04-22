import mongoose from "mongoose";
import colors from "colors";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log(
      `Connected to MongoDB: ${mongoose.connection.host}`.bgMagenta
    );
  } catch (error) {
    console.log(`Database error: ${error}`.bgRed.white);
    process.exit(1);
  }
};

export default connectDB;
