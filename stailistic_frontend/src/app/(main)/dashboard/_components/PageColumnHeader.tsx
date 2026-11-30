import type { ReactNode } from "react";

export function PageColumnHeader({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="flex shrink-0 items-center justify-center border-b border-stailistictext-gray/20 bg-stailistic-blue-faint/70 px-4 py-3">
            <p className="font-bold tracking-widest text-stailistic-blue-muted">
                {children}
            </p>
        </div>
    );
}
