import mongoose from 'mongoose'
import dotenv from "dotenv";

dotenv.config();
console.log("MONGO_URI exists:", !!process.env.MONGO_URI);

const connectDB = async() => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);

    console.log("Mongodb connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed ❌", error);
    process.exit(1);
  }
    
}

export default connectDB 