import mongoose from "mongoose";

export const ConnectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    // Already connected
    return;
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("DB connected");
};
