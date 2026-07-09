"use client"
import { MessageSquare, Plus, BrainCircuit, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useEffect, useState } from "react"
import Link from "next/link"


export function AppSidebar() {
  const [chats, setChats] = useState<{ _id: string; title: string }[]>([])

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const res = await fetch("/api/chats")
        const data = await res.json()
        setChats(data)
      } catch (error) {
        console.error("Failed to load chats", error)
      }
    }
    fetchChats()
    window.addEventListener("newChatCreated", fetchChats)
    return () => {
      window.removeEventListener("newChatCreated", fetchChats)
    }

  }, []) // Empty array means this runs exactly once when the sidebar loads

  return (
    <Sidebar>
      {/* HEADER: Actionable buttons like 'New Chat' */}
      <SidebarHeader className="p-4">
        {/* name is MIRA  */}
        <div className="flex items-center gap-2 mb-4">
          <BrainCircuit className="h-5 w-5 text-primary animate-pulse" />
          <h1 className="text-xl font-bold">MIRA</h1>
        </div>
        <Link href="/">
          <Button className="w-full justify-start gap-2" variant="default">
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </Link>
      </SidebarHeader>

      {/* CONTENT: Scrollable chat history */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Recent Chats</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {chats.map((chat) => (
                <SidebarMenuItem key={chat._id}>
                  <SidebarMenuButton asChild>
                    <Link href={`/chat/${chat._id}`} className="gap-2">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                      <span className="truncate">{chat.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* FOOTER: Global app navigation (Memory Dashboard, Settings) */}
      <SidebarFooter className="p-4 border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Memory Dashboard">
              <a href="/memory" className="gap-2 text-primary">
                <BrainCircuit className="h-4 w-4" />
                <span>Memory Dashboard</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <a href="/settings" className="gap-2">
                <Settings className="h-4 w-4 text-muted-foreground" />
                <span>Settings</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}