"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
// import { Badge } from "@/components/ui/badge"
import { SendHorizonal, BrainCircuit, Sparkles } from "lucide-react"
import { Message, MessageContent } from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Spinner } from "@/components/ui/spinner"
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"
import { IMessage } from "@/app/types"

interface ChatWorkspaceProps {
  initialChatId?: string | null
  initialMessages?: IMessage[]
}

export default function ChatWorkspace({ initialChatId = null, initialMessages = [] }: ChatWorkspaceProps) {
  const [input, setInput] = useState<string>("")
  const [messages, setMessages] = useState<IMessage[]>(initialMessages) // Load the history!
  const [currentChatId, setCurrentChatId] = useState<string | null>(initialChatId) // Load the ID!
  const [loadingState, setLoadingState] = useState<boolean>(false)
  const handleSendMessage = async () => {
    if (!input.trim()) return

    const userMsg: IMessage = { _id: Date.now().toString(), role: "user", content: input }
   
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setLoadingState(true)


    try {
      // Send the entire message history to our backend route
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })), chatId: currentChatId}),
      })

      const data = await response.json()
      if (data.chatId && !currentChatId) {
        setCurrentChatId(data.chatId)
        window.history.replaceState(null, "", `/chat/${data.chatId}`)
        window.dispatchEvent(new Event("newChatCreated"))
      }

      if (data.message) {
        const assistantMsg: IMessage = {
          _id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message,
        }
        setMessages((prev) => [...prev, assistantMsg])
      }
    } catch (error) {
      console.error("Chat error:", error)
    }
    finally {
      setLoadingState(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-4xl mx-auto w-full px-4">


      {/* 2. CHAT HISTORY DISPLAY CONTAINER */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 scrollbar-thin">
        {messages.length == 0 &&
          <div className="flex flex-col items-center gap-2 mb-4 h-3/4 w-full justify-center">
            <div className="flex justify-center items-center gap-5">
              <BrainCircuit className="size-12 text-primary animate-pulse" />
              <h1 className="text-5xl font-bold">Welcome to Mira</h1>
            </div>
            <p className="text-sm text-muted-foreground">Your AI assistant with memory capabilities.</p>
          </div>
        }
        {
          messages.map((message) => (
            // <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            //   <div className={`max-w-[70%] p-3 rounded-lg ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
            //     <p>{message.content}</p>

            //   </div>
            // </div>
            <Message align={message.role == "user" ? "end" : "start"} key={message._id}>
              <MessageContent>
                <Bubble variant={message.role == "user" ? "default" : "secondary"} className="max-w-[70%]">
                  <BubbleContent>
                    {message.content}
                  </BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          ))

        }
        {
          loadingState && (
            <Marker role="status">
              <MarkerIcon>
                <Spinner />
              </MarkerIcon>
              <MarkerContent className="shimmer">Thinking...</MarkerContent>
            </Marker>
          )
        }

      </div>

      {/* 3. FOOTER PROMPT BOX AND SEND ACTION */}
      <div className="border-t border-border pt-4 pb-6 bg-background">
        <div className="relative flex items-center border border-input rounded-xl bg-muted/30 p-2 focus-within:ring-1 focus-within:ring-ring">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSendMessage()
              }
            }}
            placeholder="Type your message..."
            className="flex-1 min-h-[44px] max-h-[160px] border-0 bg-transparent resize-none focus-visible:ring-0 focus-visible:ring-offset-0 py-2.5 px-3 text-sm pr-12"
            rows={1}
          />
          <div className="absolute right-3 bottom-1/2 translate-y-1/2">
            <Button
              onClick={handleSendMessage}
              size="icon"
              className="h-8 w-8 shrink-0 rounded-lg"
              disabled={!input.trim() || loadingState}
            >
              {loadingState ? <Spinner className="h-4 w-4 animate-spin" /> : <SendHorizonal className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground text-center mt-2 flex items-center justify-center gap-1">
          <Sparkles className="h-3 w-3 text-amber-500" />
          <span>Memory is enabled. I will remember important details from our conversations.</span>
        </p>
      </div>
    </div>
  )

}