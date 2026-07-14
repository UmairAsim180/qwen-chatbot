import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", "dark", geistSans.variable, geistMono.variable, "font-sans", spaceGrotesk.variable, "overflow-hidden")}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col overflow-hidden">
        <main className="flex-1 p-4 overflow-hidden">
          {children}
        </main>
      </body>
    </html>
  );
}