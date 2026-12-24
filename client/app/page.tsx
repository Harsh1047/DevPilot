import Link from "next/link";
import { ArrowRight, FolderGit2, MessageSquareCode, Sparkles } from "lucide-react";

import { DevPilotIcon } from "@/components/icons/devpilot-icon";
import { GitHubIcon } from "@/components/icons/github-icon";
import { BrandMark } from "@/components/layout/app-shell";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { buttonVariants } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import { getGithubLoginUrl } from "@/lib/api";

const features = [
    { title: "Connect GitHub", body: "Public and private repositories.", icon: FolderGit2 },
    { title: "Index with RAG", body: "Chunk and embed your codebase.", icon: Sparkles },
    { title: "Ask anything", body: "Get answers with source citations.", icon: MessageSquareCode },
];

export default function HomePage() {
    return (
        <div className="relative min-h-svh overflow-hidden bg-background">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(from_var(--primary)_l_c_h/0.07),transparent_48%)]" />

            <header className="relative z-10 mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5">
                <Link href="/"><BrandMark /></Link>
                <div className="flex items-center gap-2">
                    <ModeToggle />
                    <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-full")}>Sign in</Link>
                </div>
            </header>

            <main className="relative z-10 mx-auto flex min-h-[calc(100svh-64px)] w-full max-w-5xl flex-col justify-center px-5 pb-8 pt-4 sm:pt-6">
                <section className="mx-auto max-w-2xl text-center">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-[15px] border border-border/60 bg-card shadow-sm animate-[fade-in_500ms_ease-out_both]">
                        <DevPilotIcon className="size-10 rounded-[11px]" />
                    </div>

                    <h1 className="mt-5 font-heading text-4xl font-semibold tracking-[-0.04em] sm:text-5xl animate-[fade-in_600ms_60ms_ease-out_both]">
                        DevPilot
                    </h1>
                    <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-muted-foreground text-balance sm:text-lg animate-[fade-in_600ms_120ms_ease-out_both]">
                        Connect GitHub, index a repository, and ask questions with answers grounded in your code.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 animate-[fade-in_600ms_180ms_ease-out_both]">
                        <a href={getGithubLoginUrl()} className={cn(buttonVariants({ size: "lg" }), "group rounded-full px-5 bg-foreground text-background hover:bg-foreground/90")}>
                            <GitHubIcon className="size-4" />
                            Continue with GitHub
                            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </a>
                        <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full")}>See how it works</Link>
                    </div>
                </section>

                <section className="mt-10 grid gap-3 sm:grid-cols-3 animate-[fade-in_700ms_240ms_ease-out_both]">
                    {features.map((item) => (
                        <div key={item.title} className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-card/70 px-4 py-4 transition-all duration-300 hover:-translate-y-1 hover:border-border hover:shadow-md">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted transition-colors duration-300 group-hover:bg-primary/10 group-hover:text-primary">
                                <item.icon className="size-4.5" />
                            </div>
                            <div>
                                <h2 className="text-sm font-medium">{item.title}</h2>
                                <p className="mt-0.5 text-xs text-muted-foreground">{item.body}</p>
                            </div>
                        </div>
                    ))}
                </section>
            </main>

        </div>
    );
}