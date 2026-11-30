'use client'
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavButtonProps {
    pageTitle: string;
    buttonText: string;
    smallerText: string;
    icon: React.ReactNode;
    currentPage: boolean;
}
export default function NavButton({
    pageTitle,
    buttonText,
    smallerText,
    icon,
}: NavButtonProps) {
    const path = usePathname();

    return (
        
        <Link
            href={`/${pageTitle}`}
            title={buttonText}
            className={(path !== `/${pageTitle}`) ? "group flex w-full items-center justify-center gap-3 rounded-xl border border-transparent px-3 py-3 transition-all hover:border-stailistictext-gray/15 hover:bg-white hover:shadow-sm sm:justify-start"
            : "group flex w-full items-center justify-center gap-3 rounded-xl px-3 py-3 transition-all border-stailistictext-gray/15 bg-white shadow-sm sm:justify-start cursor-auto"}
        >
            <span className="shrink-0 text-stailistic-blue-muted transition-transform group-hover:scale-110">
                {icon}
            </span>

            <span className="hidden min-w-0 sm:block">
                <span className="block font-semibold text-stailistic-blue-muted">
                    {buttonText}
                </span>

                <span className="mt-0.5 block text-xs text-gray-500">
                    {smallerText}
                </span>
            </span>
        </Link> 
    );
}