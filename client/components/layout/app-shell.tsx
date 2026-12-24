"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import { ModeToggle } from "@/components/ui/mode-toggle";

type AppShellProps = {
    title: string;
    description?: string;
    actions?: ReactNode;
    fillViewport?: boolean;
    children: ReactNode;
};

export function AppShell({
    title,
    description,
    actions,
    fillViewport = false,
    children,
}: AppShellProps) {
    return (
        <div
            className={`flex min-h-svh flex-col bg-background text-foreground ${
                fillViewport ? "h-svh overflow-hidden" : ""
            }`}
        >
            <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-xl">
                <div className="mx-auto flex min-h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
                    <Link
                        href="/dashboard"
                        aria-label="DevPilot dashboard"
                        className="flex shrink-0 items-center gap-2 font-semibold tracking-tight"
                    >
                        <DevPilotIcon className="size-7 rounded-[7px]" />
                        DevPilot
                    </Link>
                    <div className="flex min-w-0 items-center gap-2">
                        {actions}
                        <ModeToggle />
                    </div>
                </div>
            </header>
            <main
                className={`mx-auto flex w-full max-w-7xl min-h-0 flex-1 flex-col ${
                    fillViewport ? "overflow-hidden" : ""
                }`}
            >
                {(title || description) && (
                    <div className="border-b px-4 py-4 md:px-6">
                        <h1 className="truncate font-heading text-lg font-semibold tracking-tight">
                            {title}
                        </h1>
                        {description && (
                            <p className="mt-1 text-sm text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                )}
                {children}
            </main>
        </div>
    );
}

export function BrandMark() {
    return (
        <span className="flex items-center gap-2.5 font-semibold tracking-tight">
            <DevPilotIcon className="size-7 rounded-[7px]" />
            DevPilot
        </span>
    );
}
