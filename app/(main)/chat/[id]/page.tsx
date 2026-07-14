import connectDB from "@/lib/connectDB"
import { Chat } from "@/lib/model/Chats"
import ChatWorkspace from "@/components/chat/ChatWorkspace"
import { redirect } from "next/navigation"

export default async function ChatPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  await connectDB()

  const { id: chatId } = await params

  const chatDoc = await Chat.findById(chatId).lean()



  if (!chatDoc) {
    redirect("/")
  }


  const serializedMessages = chatDoc.messages.map((msg: any) => ({
    _id: msg._id.toString(),
    role: msg.role,
    content: msg.content,
  }))


  return (
    <ChatWorkspace
      initialChatId={chatId}
      initialMessages={serializedMessages}
    />
  )
}