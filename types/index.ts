import mongoose, { Document } from "mongoose";

export interface IConflicts {
  oldMemoryId: string;
  oldFact: string;
  newFact: string;
}


// 1. Plain Objects (Safe for React & Frontend)
export interface IMessage {
  _id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt?: Date;
}


export interface IChat {
  _id: string; // Use string for the frontend, not ObjectId!
  userId: string;
  title: string;
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IMemory {
  _id: string;
  userId: string;
  category: "preference" | "technical" | "personal" | "project_rule";
  fact: string;
  isActive: boolean;
  sourceChatId?: string;
  createdAt: Date;
}
export interface IUser {
  email: string;
  password?: string;
  name?: string;
  bio: string;
  createdAt: Date;
  updatedAt: Date;
}

// 2. Mongoose Documents (Strictly for your backend models)
// This magically combines your plain types with the Mongoose superpowers
export interface IChatDocument extends Omit<IChat, '_id' | 'userId'>, Document {
  userId: mongoose.Types.ObjectId;
}

export interface IMemoryDocument extends Omit<IMemory, '_id' | 'userId'>, Document {
  userId: mongoose.Types.ObjectId;
}