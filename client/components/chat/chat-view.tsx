"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";

import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatMessages } from "@/components/chat/chat-messages";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { IndexingState } from "@/components/chat/indexing-state";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    useChatMessages,
    useChatSessions,
    useCreateChatSession,
    useStreamChat,
} from "@/hooks/use-chat";
import { useIndexStatus, useRepository } from "@/hooks/use-repos";
import { useAiApiKeyStatus } from "@/hooks/use-ai-api-keys";

export function ChatView({ repoId }: { repoId: string }) {
    const repoQuery = useRepository(repoId);
    const isIndexing = repoQuery.data?.indexStatus === "INDEXING";
    const statusQuery = useIndexStatus(
        repoId,
        isIndexing || repoQuery.data?.indexStatus === "PENDING"
    );

    const indexStatus =
        statusQuery.data?.indexStatus ?? repoQuery.data?.indexStatus;
    const ready = indexStatus === "READY";

    const sessionsQuery = useChatSessions(repoId, ready);
    const aiApiKeyStatusQuery = useAiApiKeyStatus();
    const createSession = useCreateChatSession(repoId);
    const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
        null
    );
    const autoCreateRef = useRef(false);

    const sessionId =
        selectedSessionId ?? sessionsQuery.data?.[0]?.id ?? null;

    const messagesQuery = useChatMessages(sessionId);
    const { send, stop, streaming, streamText } = useStreamChat(sessionId);
    const aiApiKeysConfigured = Boolean(
        aiApiKeyStatusQuery.data?.groqConfigured &&
        aiApiKeyStatusQuery.data?.geminiConfigured
    );

    useEffect(() => {
        if (!ready || sessionsQuery.isLoading) return;
        if (sessionsQuery.data && sessionsQuery.data.length > 0) return;
        if (
            !sessionsQuery.isSuccess ||
            (sessionsQuery.data?.length ?? 0) > 0 ||
            autoCreateRef.current
        ) {
            return;
        }

        autoCreateRef.current = true;
        createSession.mutate(undefined, {
            onSuccess: (session) => setSelectedSessionId(session.id),
            onError: () => {
                autoCreateRef.current = false;
            },
        });
    }, [
        ready,
        sessionsQuery.isLoading,
        sessionsQuery.isSuccess,
        sessionsQuery.data,
        createSession,
    ]);

    if (repoQuery.isLoading) {
        return (
            <AppShell title="Loading chat…">
                <div className="grid flex-1 gap-4 p-4 md:grid-cols-[18rem_1fr]">
                    <Skeleton className="min-h-80 rounded-2xl" />
                    <Skeleton className="min-h-80 rounded-2xl" />
                </div>
            </AppShell>
        );
    }

    if (repoQuery.isError || !repoQuery.data) {
        return (
            <AppShell title="Repository unavailable">
                <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
                    <p className="text-sm text-muted-foreground">
                        {(repoQuery.error as Error)?.message ?? "Repository not found"}
                    </p>
                    <Button nativeButton={false} render={<Link href="/dashboard" />}>Back to dashboard</Button>
                </div>
            </AppShell>
        );
    }

    const repo = repoQuery.data;

    return (
        <AppShell
            title={repo.fullName}
            fillViewport
            description={
                ready
                    ? "Ask questions grounded in this repository"
                    : "Waiting for indexing to finish"
            }
            actions={
                <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/dashboard" />}>
                    <ArrowLeft data-icon="inline-start" />
                    Repos
                </Button>
            }
        >
            <div className="flex min-h-0 flex-1 flex-col md:flex-row">
                <ChatSidebar
                    repo={{
                        ...repo,
                        indexStatus: indexStatus ?? repo.indexStatus,
                        filesProcessed:
                            statusQuery.data?.filesProcessed ?? repo.filesProcessed,
                        filesTotal: statusQuery.data?.filesTotal ?? repo.filesTotal,
                        chunkCount: statusQuery.data?.chunkCount ?? repo.chunkCount,
                        errorMessage: statusQuery.data?.errorMessage ?? repo.errorMessage,
                    }}
                    sessionId={sessionId}
                    onSelectSession={setSelectedSessionId}
                    onDeleteSession={(deletedSessionId) => {
                        if (sessionId !== deletedSessionId) return;
                        const nextSession = sessionsQuery.data?.find(
                            (session) => session.id !== deletedSessionId
                        );
                        autoCreateRef.current = !nextSession;
                        setSelectedSessionId(nextSession?.id ?? null);
                        if (!nextSession) stop();
                    }}
                />

                <section className="flex min-h-0 min-w-0 flex-1 flex-col">
                    {!ready ? (
                        <IndexingState repo={repo} status={statusQuery.data} />
                    ) : (
                        <>
                            {aiApiKeyStatusQuery.isSuccess && !aiApiKeysConfigured && (
                                <div
                                    role="status"
                                    className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm"
                                >
                                    <span>Add your Groq and Gemini API keys to start asking questions.</span>
                                    <Link
                                        href="/dashboard/settings"
                                        className="font-medium text-primary underline-offset-4 hover:underline"
                                    >
                                        Configure keys
                                    </Link>
                                </div>
                            )}
                            {aiApiKeyStatusQuery.isError && (
                                <div
                                    role="alert"
                                    className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"
                                >
                                    <span>Could not check your AI provider keys.</span>
                                    <Link
                                        href="/dashboard/settings"
                                        className="font-medium text-primary underline-offset-4 hover:underline"
                                    >
                                        Open settings
                                    </Link>
                                </div>
                            )}
                            <ChatMessages
                                repo={repo}
                                messages={messagesQuery.data ?? []}
                                streamText={streamText}
                                isGenerating={streaming}
                                isLoading={messagesQuery.isLoading}
                            />
                            <ChatComposer
                                disabled={!sessionId || !aiApiKeysConfigured}
                                streaming={streaming}
                                onSend={send}
                                onStop={stop}
                            />
                        </>
                    )}
                </section>
            </div>
        </AppShell>
    );
}