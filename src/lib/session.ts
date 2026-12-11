import "server-only";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import type { UserRole } from "@/types";

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export function getDashboardPathForRole(role?: string | null): string {
  if (role === "admin") return "/admin";
  if (role === "vendor") return "/vendor";
  if (role === "customer") return "/customer";

  return "/login?error=invalid-role";
}

export function isAllowedRole(
  role: string | undefined | null,
  allowedRoles: UserRole[],
): role is UserRole {
  return typeof role === "string" && allowedRoles.includes(role as UserRole);
}
