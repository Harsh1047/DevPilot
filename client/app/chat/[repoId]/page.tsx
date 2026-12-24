import { Suspense } from "react";

import { ChatView } from "@/components/chat/chat-view";
import { RequireAuth } from "@/components/providers/require-auth";
import { Skeleton } from "@/components/ui/skeleton";

type ChatPageProps = {
    params: Promise<{ repoId: string }>;
};

async function ChatContent({ params }: ChatPageProps) {
    const { repoId } = await params;

    return (
        <RequireAuth>
            <ChatView repoId={repoId} />
        </RequireAuth>
    );
}

export default function ChatPage({ params }: ChatPageProps) {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-svh flex-col gap-4 p-4 md:p-6">
                    <Skeleton className="h-14 w-full rounded-2xl" />
                    <div className="grid flex-1 gap-4 md:grid-cols-[18rem_1fr]">
                        <Skeleton className="min-h-80 rounded-2xl" />
                        <Skeleton className="min-h-80 rounded-2xl" />
                    </div>
                </main>
            }
        >
            <ChatContent params={params} />
        </Suspense>
    );
}
