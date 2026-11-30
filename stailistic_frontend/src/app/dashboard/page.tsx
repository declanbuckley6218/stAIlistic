import Link from "next/link";
import { Shirt, Layers3 } from "lucide-react";

import StailisticLogo from "@/components/ui/stailisticlogo";
import WardrobePageColumn from "./_components/WardrobePageColumn";
import OutfitterPageColumn from "./_components/OutfitterPageColumn";
import NavButton from "@/components/ui/NavButton";

export default function DashboardHome() {
    return (
        <div className="flex h-dvh w-full overflow-hidden bg-slate-50 font-sans text-slate-800">
            {/* Sidebar */}
            <aside className="flex h-full w-16 shrink-0 flex-col border-r border-gray-200 bg-stailistic-blue-faint sm:w-60">
                {/* Logo */}
                <div className="flex shrink-0 items-center justify-center border-b border-gray-200 bg-white/60 p-3 sm:p-4">
                    <div className="hidden sm:block">
                        <StailisticLogo isButton={true} href="/" />
                    </div>

                    <span className="text-2xl font-bold text-stailistic-blue-muted sm:hidden">
                        S
                    </span>
                </div>

                {/* Navigation */}
                <nav className="flex flex-col gap-2 p-2 sm:p-3">
                    <NavButton
                        pageTitle="wardrobe"
                        buttonText="Wardrobe"
                        smallerText="View, edit, and add clothing"
                        icon={<Shirt size={20} />}
                    />

                    <NavButton
                        pageTitle="outfitter"
                        buttonText="Outfitter"
                        smallerText="View, edit, and create outfits"
                        icon={<Layers3 size={20} />}
                    />
                </nav>
            </aside>

            {/* Main dashboard */}
            <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 xl:overflow-hidden">
                <div className="mx-auto flex min-h-full max-w-[1600px] flex-col gap-5 xl:h-full">
                    {/* Dashboard heading */}
                    <header className="shrink-0">
                        <h1 className="text-2xl font-bold text-stailistic-text sm:text-3xl">
                            Dashboard
                        </h1>

                        <p className="mt-1 text-sm text-gray-500 sm:text-base">
                            Manage your wardrobe and put together outfits.
                        </p>
                    </header>

                    {/* Dashboard columns */}
                    <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 xl:grid-cols-2">
                        <section className="h-[70vh] min-h-[34rem] min-w-0 xl:h-full">
                            <WardrobePageColumn />
                        </section>

                        <section className="h-[70vh] min-h-[34rem] min-w-0 xl:h-full">
                            <OutfitterPageColumn />
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
}


