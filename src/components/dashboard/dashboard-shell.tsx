"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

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
      setMobileNavOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  const renderNavItems = (onNavigate?: () => void) =>
    navItems.map((item) => {
      const active = isRouteActive(item);
      return (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active ? "page" : undefined}
          onClick={onNavigate}
          className={cn(
            "inline-flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
            active
              ? "bg-primary text-primary-foreground shadow-xs shadow-primary/20"
              : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
          )}
        >
          {renderNavIcon(item.icon)}
          <span>{item.label}</span>
        </Link>
      );
    });

  const activeSection = navItems.find(isRouteActive)?.label ?? title;

  return (
    <div className="min-h-full bg-muted/25">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-5 px-4 pb-8 pt-4 sm:px-6 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:py-8">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm lg:hidden">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {activeSection}
            </p>
            <p className="truncate text-xs text-muted-foreground">{title}</p>
          </div>
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Open dashboard navigation"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[min(88vw,20rem)] gap-0 p-0"
            >
              <SheetHeader className="border-b px-5 py-5 text-left">
                <SheetTitle className="font-heading text-xl">{title}</SheetTitle>
                <p className="text-sm text-muted-foreground">{subtitle}</p>
              </SheetHeader>
              <div className="flex min-h-0 flex-1 flex-col justify-between p-4">
                <nav
                  aria-label="Dashboard navigation"
                  className="flex flex-col gap-1.5"
                >
                  {renderNavItems(() => setMobileNavOpen(false))}
                </nav>
                <div className="border-t pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <LogOut className="size-4" />
                    {signingOut ? "Signing out..." : "Sign Out"}
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <aside className="sticky top-24 hidden self-start lg:block">
          <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
            <div className="mb-5 border-b border-border/70 px-2 pb-4">
              <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Pizza className="size-5" />
              </div>
              <h2 className="font-heading text-xl font-semibold text-foreground">
                {title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            </div>

            <nav
              aria-label="Dashboard navigation"
              className="flex flex-col gap-1.5"
            >
              {renderNavItems()}
            </nav>

            <div className="mt-5 border-t border-border/70 pt-3">
              <Button
                type="button"
                variant="ghost"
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

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
