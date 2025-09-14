import { Request, Response } from "express"
import mongoose from "mongoose"
import "dotenv/config"


const MONGO_URL: string | undefined = process.env.MONGO_URL;

export const DBConnection = async () => {
  if (!MONGO_URL) {
    console.log("MONGO_URL not defined - running with mock data");
    return;
  }

  try {
    await mongoose.connect(MONGO_URL)
    // has implied unique index
    const User = (await import("../models/user.model.js")).User;
    await User.syncIndexes();

    console.log("Database connected successfully");
  } catch (err) {
    console.error("Database connection failed:", err);
  }
}


