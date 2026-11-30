import { House, Layers3, Shirt } from "lucide-react";
import StailisticLogo from "@/components/ui/stailisticlogo";
import NavButton from "@/components/ui/NavButton";

export default function Sidebar() {
  return (
    <aside className="bg-stailistic-blue-faint flex h-full w-16 shrink-0 flex-col border-r border-gray-200 sm:w-60">
      {/* Logo */}
      <div className="flex shrink-0 items-center justify-center border-b border-gray-200 bg-white/60 p-3 sm:p-4">
        <div className="hidden sm:block">
          <StailisticLogo isButton={true} href="/" />
        </div>

        <span className="text-stailistic-blue-muted text-2xl font-bold sm:hidden">
          S
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-2 p-2 sm:p-3">
        <NavButton
          pageTitle="dashboard"
          buttonText="Dashboard"
          smallerText="Overview"
          icon={<House size={20} />}
        />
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
  );
}
