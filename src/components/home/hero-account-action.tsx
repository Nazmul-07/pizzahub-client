"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/dashboard-routes";

export function HeroAccountAction() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <Skeleton className="h-11 w-40 rounded-xl" />;
  }

  if (session?.user) {
    return (
      <Link
        href={getDashboardPathForRole(session.user.role)}
        className={buttonVariants({ variant: "outline", size: "lg" })}
      >
        <LayoutDashboard className="size-4" />
        Go to Dashboard
      </Link>
    );
  }

  return (
    <Link
      href="/register"
      className={buttonVariants({ variant: "outline", size: "lg" })}
    >
      Create Free Account
    </Link>
  );
}
