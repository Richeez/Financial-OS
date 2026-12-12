"use client";

import {
  BarChart3,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  Settings,
  Target,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useDashboardData } from "@/hooks/use-dashboard-data";
import { calculateFinancialHealthScore } from "@/lib/finance/health-score";
import { getCurrentMonth } from "@/utils";

const navigation = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Transactions",
    href: "/transactions",
    icon: CreditCard,
  },
  {
    label: "Budget",
    href: "/budget",
    icon: BarChart3,
  },
  {
    label: "Goals",
    href: "/goals",
    icon: Target,
  },
  // {
  //   label: "Commitments",
  //   href: "/commitments",
  //   icon: CalendarCheck,
  // },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  const currentMonth = getCurrentMonth();
  const dashboardData = useDashboardData(currentMonth);

  const healthScore = dashboardData
    ? calculateFinancialHealthScore(dashboardData)
    : null;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-card md:block">
      <div className="flex h-full flex-col">
        <div className="border-b px-6 py-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              F
            </div>

            <div>
              <p className="font-semibold">Financial OS</p>

              <p className="text-xs text-muted-foreground">Personal finance</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navigation.map((item) => {
            const Icon = item.icon;

            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />

                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <div className="rounded-xl bg-muted p-4">
            <p className="text-xs font-medium">Financial health</p>

            <p className="mt-1 text-2xl font-bold">
              {healthScore?.status === "available"
                ? `${healthScore.score}%`
                : "--"}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {healthScore?.status === "available"
                ? healthScore.risk === "low"
                  ? "Your finances are looking strong."
                  : healthScore.risk === "moderate"
                    ? "There is room to improve your finances."
                    : "Your finances may need attention."
                : "Record financial activity to see your health score."}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
