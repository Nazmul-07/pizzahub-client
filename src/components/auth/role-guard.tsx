import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import {
  getDashboardPathForRole,
  getServerSession,
  isAllowedRole,
} from "@/lib/session";
import type { UserRole } from "@/types";

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export async function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.isBlocked) {
    redirect("/login?error=blocked");
  }

  const userRole = session.user.role;
  if (!isAllowedRole(userRole, allowedRoles)) {
    redirect(getDashboardPathForRole(userRole));
  }

  return <>{children}</>;
}
