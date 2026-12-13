"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Pizza } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/dashboard-routes";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function completeSignIn() {
      try {
        const sessionResult = await authClient.getSession();
        const user = sessionResult.data?.user;

        if (!active) return;

        if (sessionResult.error || !user) {
          router.replace("/login?error=google");
          return;
        }

        if (user.isBlocked) {
          const signOutResult = await authClient.signOut();
          if (signOutResult.error) {
            throw new Error(signOutResult.error.message);
          }
          router.replace("/login?error=blocked");
          return;
        }

        if (
          user.role !== "admin" &&
          user.role !== "vendor" &&
          user.role !== "customer"
        ) {
          router.replace("/login?error=invalid-role");
          return;
        }

        const redirectParam = new URLSearchParams(window.location.search).get(
          "redirect",
        );
        const redirectTarget =
          redirectParam?.startsWith("/") && !redirectParam.startsWith("//")
            ? redirectParam
            : getDashboardPathForRole(user.role);

        router.replace(redirectTarget);
        router.refresh();
      } catch {
        if (active) {
          setErrorMessage(
            "Unable to complete Google sign in. Please return to sign in and try again.",
          );
        }
      }
    }

    void completeSignIn();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="flex flex-1 items-center justify-center bg-secondary/35 px-4 py-10">
      <Card className="w-full max-w-md border-border/80 shadow-xl">
        <CardHeader className="items-center space-y-3 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <Pizza className="size-5" />
          </div>
          <CardTitle className="font-heading text-2xl font-bold">
            {errorMessage ? "Sign in couldn’t be completed" : "Signing you in"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          {errorMessage ? (
            <>
              <p role="alert" className="text-sm text-destructive">
                {errorMessage}
              </p>
              <Link
                href="/login"
                className={buttonVariants({ className: "w-full" })}
              >
                Return to sign in
              </Link>
            </>
          ) : (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Checking your PizzaHub account...
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
