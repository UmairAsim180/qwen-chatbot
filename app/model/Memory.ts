import mongoose, { Schema, Document } from "mongoose";

export interface IMemory extends Document {
  category: "preference" | "technical" | "personal" | "project_rule";
  fact: string;
  isActive: boolean;
  sourceChatId?: string; // To remember which conversation this came from
  createdAt: Date;
}

const MemorySchema = new Schema<IMemory>({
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

export const Memory = mongoose.models.Memory || mongoose.model<IMemory>("Memory", MemorySchema);