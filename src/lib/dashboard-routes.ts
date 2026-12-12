export function getDashboardPathForRole(
  role?: string | null,
  fallback = "/customer",
): string {
  if (role === "admin") return "/admin";
  if (role === "vendor") return "/vendor";
  if (role === "customer") return "/customer";
  return fallback;
}
