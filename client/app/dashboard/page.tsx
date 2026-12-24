"use client";

import { RequireAuth } from "@/components/providers/require-auth";import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertCircle,
    BookOpen,
    Check,
    ChevronRight,
    Clock3,
    ExternalLink,
    LogOut,
    MessageSquare,
    RefreshCw,
    Search,
    Settings,
    Sparkles,
} from "lucide-react";

import { api, type Repository } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { useCurrentUser, useLogout } from "@/hooks/use-auth";
import { BrandMark } from "@/components/layout/app-shell";
import { getLanguageLabel, LanguageIcon } from "@/components/icons/language-icon";
import { GitHubIcon } from "@/components/icons/github-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ModeToggle } from "@/components/ui/mode-toggle";
import { useAiApiKeyStatus } from "@/hooks/use-ai-api-keys";
import { toast } from "@/components/ui/toast";

function formatCount(count: number) {
    return new Intl.NumberFormat("en", { notation: count >= 1000 ? "compact" : "standard" }).format(count);
}

function StatusBadge({ repository }: { repository: Repository }) {
    const status = {
        READY: { label: "Ready", className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", icon: <Check /> },
        INDEXING: { label: "Indexing", className: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400", icon: <RefreshCw className="animate-spin" /> },
        PENDING: { label: "Pending", className: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400", icon: <Clock3 /> },
        FAILED: { label: "Failed", className: "border-destructive/20 bg-destructive/10 text-destructive", icon: <AlertCircle /> },
    }[repository.indexStatus];

    return <Badge variant="outline" className={status.className}>{status.icon}{status.label}</Badge>;
}

export default function DashboardPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"ALL" | Repository["indexStatus"]>("ALL");
    const [visibility, setVisibility] = useState<"ALL" | "PUBLIC" | "PRIVATE">("ALL");

    const userQuery = useCurrentUser();
    const aiApiKeyStatusQuery = useAiApiKeyStatus(Boolean(userQuery.data));
    const logoutMutation = useLogout();
    const reposQuery = useQuery({
        queryKey: queryKeys.repos.list(),
        queryFn: () => api.listRepos(true),
        enabled: Boolean(userQuery.data),
    });

    useEffect(() => {
        if (!userQuery.isLoading && !userQuery.data) {
            router.replace("/login");
        }
    }, [userQuery.isLoading, userQuery.data, router]);

    useEffect(() => {
        if (!reposQuery.data?.some((repo) => repo.indexStatus === "INDEXING" || repo.indexStatus === "PENDING")) return;
        const interval = window.setInterval(() => {
            queryClient.invalidateQueries({ queryKey: queryKeys.repos.list() });
        }, 3000);
        return () => window.clearInterval(interval);
    }, [reposQuery.data, queryClient]);

    const refreshMutation = useMutation({
        mutationFn: () => api.listRepos(true),
        onSuccess: (repos) => queryClient.setQueryData(queryKeys.repos.list(), repos),
    });

    const indexMutation = useMutation({
        mutationFn: (id: string) => api.startIndex(id),
        onSuccess: (repo) => {
            queryClient.setQueryData<Repository[]>(queryKeys.repos.list(), (old) =>
                old?.map((item) => item.id === repo.id ? repo : item)
            );
        },
        onError: (error: Error) => {
            toast.add({
                title: "Could not start indexing",
                description: error.message,
                type: "error",
            });
        },
    });

    const filteredRepos = useMemo(() => {
        const term = search.trim().toLowerCase();
        return (reposQuery.data ?? []).filter((repo) => {
            const matchesSearch = !term
                || repo.fullName.toLowerCase().includes(term)
                || repo.description?.toLowerCase().includes(term)
                || repo.language?.toLowerCase().includes(term)
                || false;
            const matchesVisibility = visibility === "ALL"
                || (visibility === "PRIVATE" && repo.isPrivate)
                || (visibility === "PUBLIC" && !repo.isPrivate);
            return (filter === "ALL" || repo.indexStatus === filter)
                && matchesVisibility
                && matchesSearch;
        });
    }, [reposQuery.data, search, filter, visibility]);

    const stats = useMemo(() => {
        const repos = reposQuery.data ?? [];
        return {
            total: repos.length,
            ready: repos.filter((repo) => repo.indexStatus === "READY").length,
            chunks: repos.reduce((sum, repo) => sum + repo.chunkCount, 0),
        };
    }, [reposQuery.data]);

    if (userQuery.isLoading) {
        return (
            <div className="min-h-svh bg-background p-6">
                <div className="mx-auto max-w-6xl space-y-6">
                    <Skeleton className="h-10 w-44" />
                    <Skeleton className="h-28 w-full" />
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((item) => <Skeleton key={item} className="h-52" />)}
                    </div>
                </div>
            </div>
        );
    }

    if (!userQuery.data) return null;

    const user = userQuery.data;

    return (
        <div className="min-h-svh bg-background text-foreground">
            <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
                <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link href="/dashboard" aria-label="DevPilot dashboard"><BrandMark /></Link>
                    <div className="flex items-center gap-2">
                        <ModeToggle />
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                nativeButton={false}
                                render={<Button variant="ghost" size="icon" />}
                            >
                                <Avatar size="sm">
                                    {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.displayName} />}
                                    <AvatarFallback>{user.displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <span className="sr-only">Open user menu</span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <div className="px-3 py-2 text-sm">
                                    <p className="font-medium">{user.displayName}</p>
                                    <p className="text-muted-foreground">@{user.githubUsername}</p>
                                </div>
                                <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
                                    <Settings />Settings
                                </DropdownMenuItem>
                                <DropdownMenuItem variant="destructive" onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending}>
                                    <LogOut />Log out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            {aiApiKeyStatusQuery.isSuccess &&
                (!aiApiKeyStatusQuery.data.geminiConfigured ||
                    !aiApiKeyStatusQuery.data.groqConfigured) && (
                    <div className="mx-auto mt-5 flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm">
                        <span>
                            Add your Gemini key to index repositories and Groq key to chat.
                        </span>
                        <Link
                            href="/dashboard/settings"
                            className="font-medium text-primary underline-offset-4 hover:underline"
                        >
                            Set up API keys
                        </Link>
                    </div>
                )}

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                <section className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" />GitHub workspace</div>
                        <h1 className="text-3xl font-semibold tracking-tight">Repositories</h1>
                        <p className="mt-1 text-muted-foreground">Index codebases and ask DevPilot questions.</p>
                    </div>
                    <Button variant="outline" onClick={() => refreshMutation.mutate()} disabled={refreshMutation.isPending}>
                        <RefreshCw className={refreshMutation.isPending ? "animate-spin" : ""} />
                        Refresh repositories
                    </Button>
                </section>

                <section className="mb-8 grid gap-3 sm:grid-cols-3">
                    {[
                        ["Repositories", stats.total, <BookOpen key="book" />],
                        ["Ready", stats.ready, <Check key="check" />],
                        ["Code chunks", formatCount(stats.chunks), <Sparkles key="spark" />],
                    ].map(([label, value, icon]) => (
                        <Card key={String(label)} size="sm">
                            <CardContent className="flex items-center justify-between">
                                <div><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>
                                <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">{icon}</div>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <section className="mb-5 flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search repositories or languages..." className="pl-9" />
                    </div>
                    <div className="flex gap-2 overflow-x-auto">
                        <span className="sr-only">Visibility</span>
                        {(["ALL", "PUBLIC", "PRIVATE"] as const).map((item) => (
                            <Button key={item} size="sm" variant={visibility === item ? "default" : "outline"} onClick={() => setVisibility(item)}>
                                {item.charAt(0) + item.slice(1).toLowerCase()}
                            </Button>
                        ))}
                        <span className="mx-1 w-px bg-border" />
                        {(["ALL", "READY", "INDEXING", "PENDING", "FAILED"] as const).map((item) => (
                            <Button key={item} size="sm" variant={filter === item ? "default" : "outline"} onClick={() => setFilter(item)}>
                                {item === "ALL" ? "All statuses" : item.charAt(0) + item.slice(1).toLowerCase()}
                            </Button>
                        ))}
                    </div>
                </section>

                {reposQuery.isLoading ? (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((item) => <Skeleton key={item} className="h-52" />)}
                    </div>
                ) : reposQuery.isError ? (
                    <Card><CardContent className="flex flex-col items-center py-12 text-center"><AlertCircle className="mb-3 size-8 text-destructive" /><CardTitle>Couldn’t load repositories</CardTitle><CardDescription className="mt-1">Check your connection and try again.</CardDescription><Button className="mt-4" variant="outline" onClick={() => reposQuery.refetch()}><RefreshCw />Retry</Button></CardContent></Card>
                ) : filteredRepos.length === 0 ? (
                    <Card><CardContent className="flex flex-col items-center py-12 text-center"><GitHubIcon className="mb-3 size-8 text-muted-foreground" /><CardTitle>No repositories found</CardTitle><CardDescription className="mt-1">Try changing your search or filters.</CardDescription></CardContent></Card>
                ) : (
                    <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {filteredRepos.map((repo) => {
                            const progress = repo.filesTotal > 0 ? Math.round((repo.filesProcessed / repo.filesTotal) * 100) : 0;
                            const canIndex = repo.indexStatus !== "INDEXING";
                            return (
                                <Card key={repo.id} className="transition-shadow hover:shadow-lg">
                                    <CardHeader>
                                        <div className="flex items-start gap-3">
                                            <LanguageIcon language={repo.language} size="lg" />
                                            <div className="min-w-0 flex-1">
                                                <CardTitle className="truncate"><a href={repo.htmlUrl ?? "#"} target="_blank" rel="noreferrer" className="hover:underline">{repo.fullName}</a></CardTitle>
                                                <CardDescription className="mt-1 line-clamp-2 min-h-10">{repo.description || "No description provided."}</CardDescription>
                                            </div>
                                        </div>
                                        <div className="mt-3 flex items-center justify-between gap-2">
                                            <StatusBadge repository={repo} />
                                            <Badge variant="outline">{repo.isPrivate ? "Private" : "Public"}</Badge>
                                        </div>
                                        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                                            <LanguageIcon language={repo.language} size="sm" />
                                            <span>{getLanguageLabel(repo.language)}</span>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        {(repo.indexStatus === "INDEXING" || repo.indexStatus === "PENDING") && (
                                            <Progress value={progress} className="mb-4"><span className="text-xs text-muted-foreground">{repo.filesProcessed} of {repo.filesTotal} files</span><span className="ml-auto text-xs text-muted-foreground">{progress}%</span></Progress>
                                        )}
                                        {repo.indexStatus === "FAILED" && repo.errorMessage && <p className="mb-3 line-clamp-2 text-xs text-destructive">{repo.errorMessage}</p>}
                                        {repo.indexStatus === "READY" ? (
                                            <div className="mb-4 flex items-center gap-4 text-xs text-muted-foreground"><span>{formatCount(repo.chunkCount)} chunks</span><span>{formatCount(repo.filesProcessed)} files</span></div>
                                        ) : <div className="mb-4 text-xs text-muted-foreground">Branch: {repo.defaultBranch}</div>}
                                        <div className="flex flex-wrap gap-2">
                                            {repo.indexStatus === "READY" ? (
                                                <Button className="flex-1" size="sm" onClick={() => router.push(`/chat/${repo.id}`)}>
                                                    Open<ChevronRight />
                                                </Button>
                                            ) : (
                                                <Button className="flex-1" size="sm" variant="outline" disabled={!canIndex || indexMutation.isPending} onClick={() => indexMutation.mutate(repo.id)}>
                                                    {repo.indexStatus === "FAILED" ? "Retry indexing" : "Start indexing"}
                                                </Button>
                                            )}
                                            {repo.htmlUrl && (
                                                <Button size="sm" variant="outline" nativeButton={false} render={<a href={repo.htmlUrl} target="_blank" rel="noreferrer" />}>
                                                    <ExternalLink />GitHub
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                disabled={repo.indexStatus !== "READY"}
                                                onClick={() => router.push(`/chat/${repo.id}`)}
                                            >
                                                <MessageSquare />Chat
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </section>
                )}
            </main>
        </div>
    );
}