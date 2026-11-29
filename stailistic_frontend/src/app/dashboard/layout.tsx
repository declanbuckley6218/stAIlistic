import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./../globals.css";

import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/session";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StAIlistic Dashboard Page",
  description: "",
};

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/");
  return (
    // <html
    //   lang="en"
    //   className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    // >
    //   <body className="min-h-full flex flex-col">{children}</body>
    // </html>
    <div className="flex min-h-screen flex-col">{children}</div>
  );
}
