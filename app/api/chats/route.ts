import { Chat } from "@/app/model/Chats";
import connectDB from "@/app/utils/connectDB";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectDB();
    
    // Fetch all chats, sort by newest first, and only grab the ID and Title
    const chats = await Chat.find().sort({ updatedAt: -1 }).select("_id title");
    
    return NextResponse.json(chats);
  } catch (error) {
    console.error("Failed to fetch chats:", error);
    return NextResponse.json({ error: "Failed to fetch chats" }, { status: 500 });
  }
}