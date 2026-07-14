"use client";

import React, { useState } from "react";
import { User, Palette, Sparkles, HardDrive, Save, AlertCircle } from "lucide-react";


import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { signOut } from "next-auth/react";
import { updateProfile } from "@/app/actions/profile";
import { deleteAllChats } from "@/app/actions/chat";
import { deleteAllMemory } from "@/app/actions/memory";

export default function SettingsPage({ session, dbBio }: { session: any, dbBio: string }) {
    
    const [uName, setUName] = useState(session.user.name || "")
    const [bio, setBio] = useState(dbBio)
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            
            await updateProfile(uName, bio);

            
            
        } catch (error) {
            console.error("Failed to update profile", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleClearHistory = async () => {
        setIsSaving(true); // Reusing isSaving for general async operations
        try {
            await deleteAllChats()
        } catch (error) {
            console.error("Failed to clear history", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleClearMemory = async () => {
        setIsSaving(true); // Reusing isSaving for general async operations
        try {
            await deleteAllMemory()
        } catch (error) {
            console.error("Failed to clear memory", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground p-8">
            <div className="max-w-4xl mx-auto space-y-8">

                
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage your account settings, appearance, and AI preferences.
                    </p>
                </div>

                
                <Tabs defaultValue="profile" className="w-full">
                    <TabsList className="grid w-full grid-cols-2  mb-8">
                        <TabsTrigger value="profile" className="flex items-center gap-2">
                            <User className="h-4 w-4" /> <span className="hidden sm:inline">Profile</span>
                        </TabsTrigger>
                        <TabsTrigger value="data" className="flex items-center gap-2">
                            <HardDrive className="h-4 w-4" /> <span className="hidden sm:inline">Data</span>
                        </TabsTrigger>
                    </TabsList>

                    
                    <TabsContent value="profile">
                        <Card>
                            <CardHeader>
                                <CardTitle>Profile Information</CardTitle>
                                <CardDescription>
                                    Update your personal details here. This is how MIRA will address you.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Display Name</Label>
                                    <Input id="name" placeholder="Your name" value={uName} onChange={(e) => { setUName(e.target.value) }} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input disabled id="email" type="email" defaultValue={session.user.email || ""} placeholder="Your email" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="bio">Bio</Label>
                                    <Textarea
                                        id="bio"
                                        placeholder="Tell MIRA a little about yourself..."
                                        value={bio} onChange={(e) => { setBio(e.target.value) }} 
                                        className="resize-none"
                                        rows={3}
                                    />
                                </div>
                            </CardContent>
                            <CardFooter className="flex gap-2">
                                <Button onClick={handleSave} disabled={isSaving}>
                                    {isSaving ? "Saving..." : "Save Changes"}
                                </Button>
                                
                                <Button variant="outline" onClick={() => { signOut() }}>
                                    Logout
                                </Button>
                            </CardFooter>
                        </Card>
                    </TabsContent>

                    
                    <TabsContent value="data">
                        <Card className="border-destructive/20">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-destructive">
                                    <AlertCircle className="h-5 w-5" />
                                    Danger Zone
                                </CardTitle>
                                <CardDescription>
                                    Manage your raw data and chat histories. These actions cannot be undone.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-lg border-border">
                                    <div>
                                        <h4 className="font-medium text-sm">Clear All Chats</h4>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Permanently delete all conversation history from the database.
                                        </p>
                                    </div>
                                    <Button variant="destructive" size="sm" onClick={handleClearHistory}>Clear History</Button>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-lg border-border">
                                    <div>
                                        <h4 className="font-medium text-sm">Wipe Memory</h4>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Delete all stored facts and preferences from the Memory Dashboard.
                                        </p>
                                    </div>
                                    <Button variant="destructive" size="sm" onClick={handleClearMemory}>Wipe Memory</Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                </Tabs>
            </div>
        </div>
    );
}