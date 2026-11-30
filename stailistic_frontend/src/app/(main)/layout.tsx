import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/session";
import Sidebar from "@/components/Sidebar";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/");

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50 text-slate-800">
      <Sidebar />
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
