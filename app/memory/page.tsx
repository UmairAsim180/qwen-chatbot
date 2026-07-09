"use client";

import React, { useEffect, useState } from "react";
import { Search, BrainCircuit, Trash2, Calendar, Loader2 } from "lucide-react";

// shadcn/ui imports
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader
} from "@/components/ui/card";
import { IMemory } from "../model/Memory";

export default function MemoryDashboard() {
    const [memories, setMemories] = useState<IMemory[]>([]);
    const [isLoading, setIsLoading] = useState(true); // Added loading state
    const [searchQuery, setSearchQuery] = useState("");
    const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");

    useEffect(() => {
        const fetchMemories = async () => {
            try {
                const res = await fetch("/api/memory/getMemories");
                const data = await res.json();
                setMemories(data as IMemory[]);
            } catch (error) {
                console.error("Failed to load memories", error);
            } finally {
                setIsLoading(false); // Turn off loading when done
            }
        };
        
        fetchMemories();
    }, []);

    const toggleMemory = async (mem: IMemory) => {
        // 1. Optimistic Update: Change the UI instantly
        setMemories(currentMemories => 
            currentMemories.map(m => 
                m._id === mem._id ? ({ ...m, isActive: !m.isActive } as IMemory) : m
            )
        );

        // 2. Background API Call
        try {
            const res = await fetch(`/api/memory/action`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: mem._id,
                    action: "toggle",
                    activeStatus: mem.isActive,
                }),
            });
            const data = await res.json();
            
            // 3. Revert if the server failed
            if (!data.success) {
                console.error("Server failed to toggle");
                setMemories(currentMemories => 
                    currentMemories.map(m => 
                        m._id === mem._id ? ({ ...m, isActive: mem.isActive } as IMemory) : m
                    )
                );
            }
        } catch (error) {
            console.error("Network error toggling memory", error);
            // Revert state on network error
            setMemories(currentMemories => 
                currentMemories.map(m => 
                    m._id === mem._id ? ({ ...m, isActive: mem.isActive } as IMemory) : m
                )
            );
        }
    };

    const deleteMemory = async (mem: IMemory) => {
        // 1. Optimistic Update: Remove it from the UI instantly
        setMemories(currentMemories => 
            currentMemories.filter(m => m._id !== mem._id)
        );

        // 2. Background API Call
        try {
            const res = await fetch(`/api/memory/action`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: mem._id,
                    action: "delete",
                }),
            });
            const data = await res.json();
            
            // 3. Revert if the server failed
            if (!data.success) {
                console.error("Server failed to delete");
                // The safest way to revert a deletion is to re-fetch the list
                // because we just threw away the object data
                const res = await fetch("/api/memory/getMemories");
                setMemories(await res.json());
            }
        } catch (error) {
            console.error("Network error deleting memory", error);
            const res = await fetch("/api/memory/getMemories");
            setMemories(await res.json());
        }
    }

    const filteredMemories = memories.filter(mem => {
        const matchesSearch = mem.fact.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter =
            filter === "all" ? true :
                filter === "active" ? mem.isActive :
                    !mem.isActive;

        return matchesSearch && matchesFilter;
    });

    return (
        <div className="min-h-screen bg-background text-foreground p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                            <BrainCircuit className="text-primary h-8 w-8" />
                            Memory Management
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Control what MIRA remembers. Active memories influence AI responses.
                        </p>
                    </div>

                    <div className="flex gap-2 bg-muted p-1 rounded-lg">
                        {(["all", "active", "inactive"] as const).map((f) => (
                            <Button
                                key={f}
                                variant={filter === f ? "default" : "ghost"}
                                size="sm"
                                onClick={() => setFilter(f)}
                                className="capitalize"
                            >
                                {f}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search memories..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 h-12 text-base rounded-xl"
                    />
                </div>

                {/* Memory Grid */}
                {isLoading ? (
                    <div className="flex justify-center items-center py-20 text-muted-foreground">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {filteredMemories.length === 0 ? (
                            <div className="col-span-full py-12 text-center text-muted-foreground border border-dashed rounded-xl">
                                No memories found matching your criteria.
                            </div>
                        ) : (
                            filteredMemories.map((memory) => (
                                <Card
                                    key={memory._id.toString()}
                                    className={`transition-all ${memory.isActive ? "" : "opacity-60 bg-muted/50"}`}
                                >
                                    <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                                        <p className="text-sm leading-relaxed">
                                            {memory.fact}
                                        </p>
                                        <div className="ml-4 flex-shrink-0">
                                            <Switch
                                                checked={memory.isActive}
                                                onCheckedChange={() => toggleMemory(memory)}
                                                aria-label="Toggle memory status"
                                            />
                                        </div>
                                    </CardHeader>

                                    <CardContent></CardContent>

                                    <CardFooter className="flex items-center justify-between pt-4 border-t text-muted-foreground">
                                        <div className="flex items-center gap-2 text-xs">
                                            <Calendar className="h-3.5 w-3.5" />
                                            {new Date(memory.createdAt).toLocaleDateString(undefined, {
                                                month: 'short', day: 'numeric', year: 'numeric'
                                            })}
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Badge variant={memory.isActive ? "default" : "secondary"}>
                                                {memory.isActive ? "Active" : "Inactive"}
                                            </Badge>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => deleteMemory(memory)}
                                                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </CardFooter>
                                </Card>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}