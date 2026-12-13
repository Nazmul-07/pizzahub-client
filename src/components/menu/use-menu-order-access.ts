"use client";

import { authClient } from "@/lib/auth-client";

export function useMenuOrderAccess(allowGuests = false) {
  const { data: session, isPending } = authClient.useSession();
  const isCustomer = !isPending && session?.user?.role === "customer";
  const isGuest = !isPending && !session?.user;

  return {
    session,
    isPending,
    isCustomer,
    canShowOrderButton: isCustomer || (allowGuests && isGuest),
  };
}
