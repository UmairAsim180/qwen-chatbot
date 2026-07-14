"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import { SendHorizonal, BrainCircuit, Sparkles, Brain } from "lucide-react"
import { Message, MessageContent, MessageHeader } from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Spinner } from "@/components/ui/spinner"
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"
import { IConflicts, IMemory, IMessage } from "@/types"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../ui/hover-card"
import MemConflictDialog from "@/components/memory/MemConflictDialog"
import { aiResponse } from "@/app/actions/chat"
import { extractMemory } from "@/app/actions/memory"


interface ChatWorkspaceProps {
  initialChatId?: string | null
  initialMessages?: IMessage[]
}

export default function ChatWorkspace({ initialChatId = null, initialMessages = [] }: ChatWorkspaceProps) {
  const [input, setInput] = useState<string>("")
  const [messages, setMessages] = useState<IMessage[]>(initialMessages)

  const [currentChatId, setCurrentChatId] = useState<string>(initialChatId || "")
  const [loadingState, setLoadingState] = useState<boolean>(false)
  const [memoryFacts, setMemoryFacts] = useState<{
    saved: number, messageId: string, newMemories: IMemory[], conflicts: IConflicts[],
  }[]>([])
  const [conflicts, setConflicts] = useState<IConflicts[]>([])
  const [isAlertOpen, setIsAlertOpen] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loadingState])








  const handleSendMessage = async () => {
    if (!input.trim()) return


    const userMsg: IMessage = { _id: Date.now().toString(), role: "user", content: input }
    const updatedMessages = [...messages, userMsg]


    setMessages(updatedMessages)
    setInput("")
    setLoadingState(true)

    try {

      const data = await aiResponse(updatedMessages, currentChatId)

      if (data.chatId && !currentChatId) {
        console.log("Data.ChatID sent by mongo" + data.chatId)
        console.log("Current Chat ID" + currentChatId)
        setCurrentChatId(data.chatId)
        window.history.replaceState(null, "", `/chat/${data.chatId}`)
        window.dispatchEvent(new Event("newChatCreated"))
      }

      if (data.newAssistantMessage) {
        const assistantMsg: IMessage = {
          _id: (Date.now() + 1).toString(),
          ...data.newAssistantMessage
        }
        setMessages((prev) => [...prev, assistantMsg])
        setLoadingState(false)


        const memoryData = await extractMemory(input, currentChatId || data.chatId, userMsg._id || "")


        if (memoryData.saved > 0) {
          setMemoryFacts((prevFact) => [...prevFact, memoryData]);
        }

        if (memoryData.conflicts && memoryData.conflicts.length > 0) {
          setConflicts((prev) => [...prev, ...memoryData.conflicts])
          setIsAlertOpen(true)
        }
      }
    } catch (error) {
      console.error("Chat error:", error)

    } finally {
      setLoadingState(false)
    }
  }


  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]  w-full">



      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4
          [&::-webkit-scrollbar]:w-1.5
          [&::-webkit-scrollbar-track]:bg-transparent
          [&::-webkit-scrollbar-thumb]:bg-muted-foreground/30
          [&::-webkit-scrollbar-thumb]:rounded-full
          hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/50">
        <div className="max-w-4xl mx-auto h-full w-full px-4 space-y-4">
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
            messages.map((message: IMessage) => (






              <Message className="flex flex-col" align={message.role == "user" ? "end" : "start"} key={message._id}>
                <MessageContent>
                  <MessageHeader>
                    {memoryFacts.find((fact) => fact.messageId === message._id) && (
                      <HoverCard>
                        <HoverCardTrigger className="flex items-center gap-1">
                          <Sparkles className="size-3 text-amber-500" />
                          <span className="text-xs text-muted-foreground shimmer">Memory Added</span>
                        </HoverCardTrigger>

                        <HoverCardContent className="w-80 bg-zinc-950 border border-zinc-800 p-4 rounded-xl shadow-xl">
                          <h4 className="text-sm font-semibold text-zinc-200">New Memory Added!</h4>

                          {memoryFacts
                            .filter((fact) => fact.messageId === message._id)
                            .map((fact, index) => {
                              const memories = Array.isArray(fact.newMemories)
                                ? fact.newMemories
                                : fact.newMemories
                                  ? [fact.newMemories]
                                  : []

                              return (
                                <div key={index}>
                                  {memories.map((mem, idx) => (
                                    <p key={idx} className="text-sm text-zinc-400 mt-2">
                                      - {mem.fact}
                                    </p>
                                  ))}
                                </div>
                              )
                            })}
                        </HoverCardContent>
                      </HoverCard>
                    )}
                  </MessageHeader>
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
          <div ref={bottomRef} />

        </div>

      </div>


      <div className="max-w-4xl mx-auto w-full px-4 border-t border-border pt-4 pb-6 bg-background">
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
      {isAlertOpen && <MemConflictDialog isAlertOpen={isAlertOpen} setAlertOpen={setIsAlertOpen} conflicts={conflicts} />}
    </div>
  )

}