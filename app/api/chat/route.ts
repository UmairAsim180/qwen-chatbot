import { Chat } from "@/app/model/Chats";
import { Memory } from "@/app/model/Memory";
import connectDB from "@/app/utils/connectDB";
import { NextResponse } from "next/server";
// Ensure this path matches where you saved Chat.ts

export async function POST(req: Request) {
  try {
    await connectDB();
    // 1. We now expect a chatId from the frontend (it will be null for new chats)
    const { messages, chatId } = await req.json();
    const pastMem = await Memory.find({ isActive: true });
    const memoryContext = pastMem.length > 0 ? pastMem.map(m => `- [${m.category.toUpperCase()}]: ${m.fact}`).join("\n")
      : "No memories stored yet.";


    const response = await fetch("https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.QWEN_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "qwen-max",
        messages: [
          {
            role: "system",
            content: `You are a helpful AI assistant called MIRA. Provide concise and accurate answers.
            
            CRITICAL: You have access to the following permanent memories about the user. 
            Use this context to personalize your responses seamlessly without explicitly mentioning the memory log:
            
            ${memoryContext}`
          },
          ...messages
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Qwen API error: ${response.statusText}`);
    }

    const data = await response.json();
    const assistantMessage = data.choices[0].message.content;

    // 2. Extract the newest message pair to save to DB
    const latestUserMessage = messages[messages.length - 1];
    const newAssistantMessage = { role: "assistant", content: assistantMessage };

    let currentChatId = chatId;

    // 3. Handle Saving Logic
    if (currentChatId) {
      // If we are in an existing chat, push the new message pair to the array
      await Chat.findByIdAndUpdate(currentChatId, {
        $push: { messages: { $each: [latestUserMessage, newAssistantMessage] } }
      });
    } else {
      // If this is a brand new chat, create it and generate a quick title
      const newChat = await Chat.create({
        title: latestUserMessage.content.substring(0, 35) + "...",
        messages: [latestUserMessage, newAssistantMessage],
      });
      currentChatId = newChat._id; // Grab the new ID
    }

    // 4. Return the AI response AND the chatId to the frontend
    return NextResponse.json({
      message: assistantMessage,
      chatId: currentChatId
    });

  } catch (error) {
    console.error("Error calling Qwen:", error);
    return NextResponse.json({ error: "Failed to fetch response from Qwen" }, { status: 500 });
  }
}