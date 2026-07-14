import mongoose, { Schema, Document } from "mongoose";
import { IChat, IChatDocument, IMessage } from "@/types/index";

const MessageSchema = new Schema<IMessage>({
  role: {
    type: String,
    enum: ["user", "assistant", "system"],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const ChatSchema = new Schema<IChatDocument>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Must match the exact name of your User model
      required: true,
      
    },
    title: {
      type: String,
      required: true,
      default: "New Chat Session"
    },
    messages: [MessageSchema],
  },
  {
    timestamps: true // Automatically creates and manages createdAt and updatedAt fields
  }
);

// Prevent Next.js from recreating the model on hot-reload during development
export const Chat = mongoose.models.Chat || mongoose.model<IChatDocument>("Chat", ChatSchema);