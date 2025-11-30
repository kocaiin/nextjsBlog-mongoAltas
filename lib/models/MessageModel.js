import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
    }
  },
  { timestamps: true } 
);

export default mongoose.models.Message || mongoose.model("Message", MessageSchema);
