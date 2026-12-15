"use client";

import {
  BarChart3,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  MoreHorizontal,
  Settings,
  Target,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Dropdown from "../ui/Dropdown";

const navigation = [
  {
    label: "Home",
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
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur md:hidden">
      <div className="grid grid-cols-5">
        {navigation?.map((item) => {
          const Icon = item.icon;

          const active =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-3 text-xs ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />

              <span>{item.label}</span>
            </Link>
          );
        })}

        <Dropdown
          trigger={
            <div className="flex flex-col items-center text-muted-foreground gap-1 py-3 text-xs">
              <MoreHorizontal className="h-5 w-5" />
              <span>More</span>
            </div>
          }
          content={
            <>
              <div className="grid gap-2">
                <Link
                  href="/commitments"
                  className="flex items-center gap-3 rounded-lg p-3 hover:bg-muted"
                >
                  <CalendarCheck className="h-5 w-5" />
                  <div>
                    <p className="font-medium">Commitments</p>
                    {/* <p className="text-xs text-muted-foreground">
                      Manage your financial configuration
                    </p> */}
                  </div>
                </Link>
                <Link
                  href="/settings"
                  className="flex items-center gap-3 rounded-lg p-3 hover:bg-muted"
                >
                  <Settings className="h-5 w-5" />
                  <div>
                    <p className="font-medium">Settings</p>
                    <p className="text-xs text-muted-foreground">
                      Manage your financial configuration
                    </p>
                  </div>
                </Link>
              </div>
            </>
          }
        />
      </div>

      {/* <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
  <DialogContent className="sm:max-w-sm">
    <DialogHeader>
      <DialogTitle>More</DialogTitle>
    </DialogHeader>

    <div className="grid gap-2">
      <Link
        href="/settings"
        onClick={() => setMoreOpen(false)}
        className="flex items-center gap-3 rounded-lg p-3 hover:bg-muted"
      >
        <Settings className="h-5 w-5" />
        <div>
          <p className="font-medium">Settings</p>
          <p className="text-xs text-muted-foreground">
            Manage your financial configuration
          </p>
        </div>
      </Link>
    </div>
  </DialogContent>
</Dialog> */}
    </nav>
  );
}
