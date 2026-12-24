"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { SettingsDashboard } from "@/components/dashboard/settings-dashboard";
import { AppShell } from "@/components/layout/app-shell";
import { RequireAuth } from "@/components/providers/require-auth";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
    return (
        <RequireAuth>
            <AppShell
                title="Settings"
                description="Manage your account and AI provider keys."
                actions={
                    <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={<Link href="/dashboard" />}
                    >
                        <ArrowLeft data-icon="inline-start" />
                        Repositories
                    </Button>
                }
            >
                <SettingsDashboard />
            </AppShell>
        </RequireAuth>
    );
}
