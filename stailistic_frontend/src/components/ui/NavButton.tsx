import Link from "next/link";

interface NavButtonProps {
    pageTitle: string;
    buttonText: string;
    smallerText: string;
    icon: React.ReactNode;
}
export default function NavButton({
    pageTitle,
    buttonText,
    smallerText,
    icon,
}: NavButtonProps) {
    return (
        <Link
            href={`/${pageTitle}`}
            title={buttonText}
            className="group flex w-full items-center justify-center gap-3 rounded-xl border border-transparent px-3 py-3 transition-all hover:border-stailistictext-gray/15 hover:bg-white hover:shadow-sm sm:justify-start"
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