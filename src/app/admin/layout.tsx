import type { ReactNode } from "react";
import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell";
import { PageSkeleton } from "@/components/shared/loading-state";

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  {
    href: "/admin",
    label: "Overview",
    icon: "overview",
    exact: true,
  },
  {
    href: "/admin/menu",
    label: "Menu Management",
    icon: "menu",
  },
  {
    href: "/admin/users",
    label: "User Management",
    icon: "users",
  },
  {
    href: "/admin/transactions",
    label: "Transactions",
    icon: "transactions",
  },
  {
    href: "/admin/profile",
    label: "Profile",
    icon: "profile",
  },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RoleGuard allowedRoles={["admin"]}>
        <DashboardShell
          title="Admin Console"
          subtitle="Manage menus, users, and transactions"
          navItems={ADMIN_NAV_ITEMS}
        >
          {children}
        </DashboardShell>
      </RoleGuard>
    </Suspense>
  );
}
