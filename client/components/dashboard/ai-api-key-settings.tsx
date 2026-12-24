"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ExternalLink, KeyRound, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
    useAiApiKeyStatus,
    useDeleteAiApiKey,
    useSaveAiApiKey,
} from "@/hooks/use-ai-api-keys";
import type { AiApiKeyProvider } from "@/lib/api";

const providers: {
    id: AiApiKeyProvider;
    name: string;
    description: string;
    keyPage: string;
    keyPageLabel: string;
    configuredField: "groqConfigured" | "geminiConfigured";
}[] = [
    {
        id: "groq",
        name: "Groq",
        description: "Generates the assistant's answers.",
        keyPage: "https://console.groq.com/keys",
        keyPageLabel: "Create a Groq key",
        configuredField: "groqConfigured",
    },
    {
        id: "gemini",
        name: "Google Gemini",
        description: "Creates code embeddings for repository search and chat context.",
        keyPage: "https://aistudio.google.com/apikey",
        keyPageLabel: "Create a Gemini key",
        configuredField: "geminiConfigured",
    },
];

export function AiApiKeySettings() {
    const statusQuery = useAiApiKeyStatus();

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Keys are encrypted before they are stored. They are never sent back to your browser.
            </p>
            {statusQuery.isLoading && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <Skeleton className="h-52 rounded-2xl" />
                    <Skeleton className="h-52 rounded-2xl" />
                </div>
            )}
            {statusQuery.isError && (
                <p role="alert" className="text-sm text-destructive">
                    Could not load API key status. Please refresh and try again.
                </p>
            )}
            {statusQuery.data && (
                <div className="grid gap-4 sm:grid-cols-2">
                    {providers.map((provider) => (
                        <ProviderApiKeyCard
                            key={provider.id}
                            provider={provider}
                            configured={statusQuery.data[provider.configuredField]}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

function ProviderApiKeyCard({
    provider,
    configured,
}: {
    provider: (typeof providers)[number];
    configured: boolean;
}) {
    const [apiKey, setApiKey] = useState("");
    const saveKey = useSaveAiApiKey();
    const deleteKey = useDeleteAiApiKey();

    function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const key = apiKey.trim();
        if (!key) return;
        saveKey.mutate(
            { provider: provider.id, apiKey: key },
            { onSuccess: () => setApiKey("") }
        );
    }

    return (
        <section className="rounded-2xl border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <KeyRound className="size-4" />
                    </span>
                    <div>
                        <h3 className="font-medium">{provider.name}</h3>
                        <p className="text-xs text-muted-foreground">{provider.description}</p>
                    </div>
                </div>
                <Badge variant={configured ? "secondary" : "outline"}>
                    {configured ? "Connected" : "Not set"}
                </Badge>
            </div>

            <form className="mt-4 space-y-3" onSubmit={save}>
                <div className="space-y-1.5">
                    <Label htmlFor={`${provider.id}-api-key`}>
                        {configured ? "Replace API key" : "API key"}
                    </Label>
                    <Input
                        id={`${provider.id}-api-key`}
                        type="password"
                        autoComplete="new-password"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={apiKey}
                        onChange={(event) => setApiKey(event.target.value)}
                        placeholder={configured ? "Enter a new key to replace" : "Paste your API key"}
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button type="submit" size="sm" disabled={!apiKey.trim() || saveKey.isPending}>
                        {saveKey.isPending ? "Saving…" : "Save key"}
                    </Button>
                    {configured && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={deleteKey.isPending}
                            onClick={() => deleteKey.mutate(provider.id)}
                        >
                            <Trash2 data-icon="inline-start" />
                            Remove
                        </Button>
                    )}
                    <Link
                        href={provider.keyPage}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                    >
                        {provider.keyPageLabel}
                        <ExternalLink className="size-3" />
                    </Link>
                </div>
            </form>
        </section>
    );
}
