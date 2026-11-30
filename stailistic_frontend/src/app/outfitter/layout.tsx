import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./../globals.css";
import { getCurrentUserId } from "@/lib/session";
import { redirect } from "next/navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OutfitterPage",
  description: "Outfits ion Stailistic",
};

export default async function OutfitterLayout({
  children,
}: LayoutProps<"/outfitter">) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/");
  return (
    <div className="flex min-h-screen flex-col">{children}</div>
  );
}
