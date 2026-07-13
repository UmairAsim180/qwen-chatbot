"use server"
import { auth } from "@/auth";
import connectDB from "@/lib/connectDB";
import { Chat } from "@/lib/model/Chats";
import { Memory } from "@/lib/model/Memory";
import User from "@/lib/model/User";
import { IMemory, IMessage } from "@/types";

export async function aiResponse(messages: IMessage[], chatId: string) {
    try {
        console.log(messages)
        console.log(chatId)
        const session = await auth();
        if (!session || !session.user) {
            throw new Error("Unauthorized User")
        }

        await connectDB();

        const [pastMem, user] = await Promise.all([
            Memory.find({ userId: session.user.id, isActive: true }),
            User.findById(session.user.id).select("name bio").lean(),
        ]);
        const memoryContext = pastMem.length > 0
            ? pastMem.map(m => `- [${m.category.toUpperCase()}]: ${m.fact}`).join("\n")
            : "No memories stored yet.";
        const userProfile = `Name: ${user?.name || "Unknown"}\nBio: ${user?.bio || "Not provided"}`;
        // ✅ THE FIX: Strip out _id and database fields before sending to Qwen
        const safeMessagesForAPI = messages.map((msg) => ({
            role: msg.role,
            content: msg.content,
        }));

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

CRITICAL: Here is what you know about the user:

USER PROFILE:
${userProfile}

MEMORIES:
${memoryContext}

Use this context to personalize your responses seamlessly without explicitly mentioning that you were given this information.`
                    },
                    ...safeMessagesForAPI // ✅ Use the cleaned array here!
                ],
            }),
        });

        if (!response.ok) {
            // This will log the actual API rejection reason to your server console
            const errorText = await response.text();
            console.error("Qwen API Error Details:", errorText);
            throw new Error(`Qwen API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        const assistantMessage = data.choices[0].message.content;

        // 2. Extract the newest message pair to save to DB
        const { _id, ...latestUserMessage } = messages[messages.length - 1];
        const newAssistantMessage: IMessage = { role: "assistant", content: assistantMessage };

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
                userId: session.user.id,
                title: latestUserMessage.content.substring(0, 35) + "...",
                messages: [latestUserMessage, newAssistantMessage],
            });
            currentChatId = newChat._id; // Grab the new ID
        }

        // 4. Return the AI response AND the chatId to the frontend
        return { newAssistantMessage, chatId }

    } catch (error) {
        console.error("Error calling Qwen:", error);
        throw new Error("Failed to fetch response from Qwen")
    }
}

export async function getChats() {
    try {
        const session = await auth();

        // 2. If they have no session, kick them out immediately
        if (!session || !session.user) {
            throw new Error("Unauthorized User")
        }
        await connectDB();

        // Fetch all chats, sort by newest first, and only grab the ID and Title
        const chats = await Chat.find({ userId: session.user.id }).sort({ updatedAt: -1 }).select("_id title").lean();

        // id to string 
        return chats.map(chat => ({ _id: chat._id.toString(), title: chat.title }))

    } catch (error) {
        console.error("Failed to fetch chats:", error);
        throw new Error("Failed to fetch chats")
    }
}
