"use client";

import { AppShell } from "@/components/layout/AppShell";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { WifiOff } from "lucide-react";
import { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { isOnline } = useNetworkStatus();
  return (
    <AppShell>
      <>
        {!!isOnline && (
          <div className="flex w-full items-center gap-3 rounded-xl border border-[#6424a7]/20 bg-[#6424a7]/10 px-4 py-3 text-[#6424a7]">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#6424a7]/15">
              <WifiOff className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">You're currently offline</p>
              <p className="text-xs opacity-80">
                Your financial data is available locally. Changes will be saved
                on this device.
              </p>
            </div>

            <span className="hidden shrink-0 rounded-full bg-[#6424a7]/15 px-3 py-1 text-xs font-medium sm:inline-flex">
              Offline mode
            </span>
          </div>
        )}

        {children}
      </>
    </AppShell>
  );
}
