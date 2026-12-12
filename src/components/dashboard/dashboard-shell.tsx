"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Pizza,
  Receipt,
  ShoppingBag,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon:
    | "overview"
    | "menu"
    | "orders"
    | "profile"
    | "subscription"
    | "transactions"
    | "users";
  exact?: boolean;
}

const DEFAULT_CUSTOMER_NAV_ITEMS: DashboardNavItem[] = [
  {
    href: "/customer",
    label: "Overview",
    icon: "overview",
    exact: true,
  },
  {
    href: "/customer/menu",
    label: "Browse Menu",
    icon: "menu",
  },
  {
    href: "/customer/orders",
    label: "My Orders",
    icon: "orders",
  },
  {
    href: "/customer/profile",
    label: "Profile Settings",
    icon: "profile",
  },
];

function renderNavIcon(icon: DashboardNavItem["icon"]) {
  switch (icon) {
    case "overview":
      return <LayoutDashboard className="size-4 shrink-0" />;
    case "menu":
      return <Pizza className="size-4 shrink-0" />;
    case "orders":
      return <ShoppingBag className="size-4 shrink-0" />;
    case "profile":
      return <User className="size-4 shrink-0" />;
    case "subscription":
      return <CreditCard className="size-4 shrink-0" />;
    case "transactions":
      return <Receipt className="size-4 shrink-0" />;
    case "users":
      return <Users className="size-4 shrink-0" />;
  }
}

interface DashboardShellProps {
  title?: string;
  subtitle?: string;
  navItems?: DashboardNavItem[];
  children: ReactNode;
}

export function DashboardShell({
  title = "Customer Dashboard",
  subtitle = "Manage your orders and account settings",
  navItems = DEFAULT_CUSTOMER_NAV_ITEMS,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const isRouteActive = (item: DashboardNavItem) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const result = await authClient.signOut();
      if (result?.error) {
        toast.error(
          result.error.message || "Failed to sign out. Please try again.",
        );
        return;
      }
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:gap-8 lg:px-8">
      {/* Sidebar / Mobile Nav */}
      <aside className="w-full shrink-0 lg:w-64">
        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="mb-4 border-b pb-3">
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          </div>

          <nav
            aria-label="Dashboard navigation"
            className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {navItems.map((item) => {
              const active = isRouteActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-secondary text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {renderNavIcon(item.icon)}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t pt-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              disabled={signingOut}
              className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="size-4" />
              {signingOut ? "Signing out..." : "Sign Out"}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
