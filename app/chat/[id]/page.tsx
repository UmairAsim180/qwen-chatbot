import connectDB from "@/app/utils/connectDB"
import { Chat } from "@/app/model/Chats"
import ChatWorkspace from "@/components/ChatWorkspace" // We will create this in the next step
import { redirect } from "next/navigation"

export default async function ChatPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  await connectDB()

  // 1. Grab the ID from the URL (e.g., /chat/12345)
  const { id: chatId } = await params

  // 2. Fetch that specific chat from MongoDB
  const chatDoc = await Chat.findById(chatId).lean()
  

  // 3. If the user typed a fake URL, send them back to the home page
  if (!chatDoc) {
    redirect("/")
  }

  // 4. Clean up the MongoDB data so React can use it
  const serializedMessages = chatDoc.messages.map((msg: any) => ({
    _id: msg._id.toString(),
    role: msg.role,
    content: msg.content,
  }))

  // 5. Render your chat interface, passing in the old messages!
  return (
    <ChatWorkspace
      initialChatId={chatId}
      initialMessages={serializedMessages}
    />
  )
}