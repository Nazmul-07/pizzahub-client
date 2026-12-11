import type { ReactNode } from "react";
import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";
import { PageSkeleton } from "@/components/shared/loading-state";

const VENDOR_NAV_ITEMS: DashboardNavItem[] = [
  {
    href: "/vendor",
    label: "Overview",
    icon: "overview",
    exact: true,
  },
  {
    href: "/vendor/menu",
    label: "My Menu Items",
    icon: "menu",
  },
  {
    href: "/vendor/orders",
    label: "Orders",
    icon: "orders",
  },
  {
    href: "/vendor/subscription",
    label: "Subscription",
    icon: "subscription",
  },
  {
    href: "/vendor/transactions",
    label: "Transactions",
    icon: "transactions",
  },
  {
    href: "/vendor/profile",
    label: "Profile Settings",
    icon: "profile",
  },
];

export default function VendorLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RoleGuard allowedRoles={["vendor"]}>
        <DashboardShell
          title="Vendor Portal"
          subtitle="Manage your menu, orders, and plan"
          navItems={VENDOR_NAV_ITEMS}
        >
          {children}
        </DashboardShell>
      </RoleGuard>
    </Suspense>
  );
}
