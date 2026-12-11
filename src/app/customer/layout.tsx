import type { ReactNode } from "react";
import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { PageSkeleton } from "@/components/shared/loading-state";

export default function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RoleGuard allowedRoles={["customer"]}>
        <DashboardShell>{children}</DashboardShell>
      </RoleGuard>
    </Suspense>
  );
}
