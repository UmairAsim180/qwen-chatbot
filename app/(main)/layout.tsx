import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "@/app/globals.css"
import { cn } from "@/lib/utils";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/Sidebar";

import { TooltipProvider } from "@/components/ui/tooltip";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MIRA - AI Assistant",
  description: "Your personal AI assistant, powered by Qwen.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  const session = await auth();

  
  if (!session) {
    redirect("/login");
  }

  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "dark", geistSans.variable, geistMono.variable, "font-sans", spaceGrotesk.variable, "overflow-hidden")}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col overflow-hidden">
        <SidebarProvider>
          <TooltipProvider>
            <AppSidebar />
            <main className="flex-1 p-4 overflow-hidden">
              <SidebarTrigger />
              {children}
            </main>
          </TooltipProvider>
        </SidebarProvider>
      </body>
    </html>
  );
}