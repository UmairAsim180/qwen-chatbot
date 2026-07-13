import {  IMemoryDocument } from "@/types";
import mongoose, { Schema } from "mongoose";


const MemorySchema = new Schema<IMemoryDocument>({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // Must match the exact name of your User model
    required: true,
  },
  category: {
    type: String,
    enum: ["preference", "technical", "personal", "project_rule"],
    required: true
  },
  fact: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  sourceChatId: {
    type: String,
    required: false
  }
}, {
  timestamps: true
});

export const Memory = mongoose.models.Memory || mongoose.model<IMemoryDocument>("Memory", MemorySchema);