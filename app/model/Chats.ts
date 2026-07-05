import mongoose, { Schema, Document } from "mongoose";
import { IMessage } from "@/app/types/index";

// Structure for an individual message


// Structure for the full Chat Document
export interface IChat extends Document {
  title: string;
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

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

const ChatSchema = new Schema<IChat>(
  {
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
export const Chat = mongoose.models.Chat || mongoose.model<IChat>("Chat", ChatSchema);