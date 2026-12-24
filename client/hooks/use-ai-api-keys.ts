"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { api, type AiApiKeyProvider } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useAiApiKeyStatus(enabled = true) {
    return useQuery({
        queryKey: queryKeys.settings.aiApiKeys(),
        queryFn: api.getAiApiKeyStatus,
        enabled,
        staleTime: 30_000,
        retry: false,
    });
}

export function useSaveAiApiKey() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ provider, apiKey }: { provider: AiApiKeyProvider; apiKey: string }) =>
            api.saveAiApiKey(provider, apiKey),
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: queryKeys.settings.aiApiKeys(),
            });
            toast.add({ title: "API key saved", type: "success" });
        },
        onError: (error: Error) => {
            toast.add({
                title: "Could not save API key",
                description: error.message,
                type: "error",
            });
        },
    });
}

export function useDeleteAiApiKey() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (provider: AiApiKeyProvider) => api.deleteAiApiKey(provider),
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: queryKeys.settings.aiApiKeys(),
            });
            toast.add({ title: "API key removed", type: "success" });
        },
        onError: (error: Error) => {
            toast.add({
                title: "Could not remove API key",
                description: error.message,
                type: "error",
            });
        },
    });
}
