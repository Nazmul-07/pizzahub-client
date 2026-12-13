"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2, Pizza, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/dashboard-routes";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function getSafeRedirect(redirectParam: string | null): string | null {
  if (!redirectParam) return null;
  if (redirectParam.startsWith("/") && !redirectParam.startsWith("//")) {
    return redirectParam;
  }
  return null;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const blockedParam = errorParam === "blocked";
  const redirectTarget = getSafeRedirect(searchParams.get("redirect"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    blockedParam
      ? "Your account has been blocked. Please contact support."
      : errorParam === "google"
        ? "Google sign in could not be completed. Please try again."
        : errorParam === "invalid-role"
          ? "Your account has an invalid role. Please contact support."
          : null,
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await authClient.signIn.email({
        email: trimmedEmail,
        password,
      });

      if (result.error) {
        const msg = result.error.message || "Invalid email or password.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      const sessionRes = await authClient.getSession();
      const user = sessionRes.data?.user;

      if (user?.isBlocked) {
        await authClient.signOut();
        const blockedMsg =
          "Your account has been blocked. Please contact support.";
        setErrorMessage(blockedMsg);
        toast.error(blockedMsg);
        return;
      }

      toast.success("Welcome back to PizzaHub!");
      const destination =
        redirectTarget ?? getDashboardPathForRole(user?.role);
      router.push(destination);
      router.refresh();
    } catch {
      const msg = "Unable to sign in right now. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-border/80 shadow-xl">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
          <Pizza className="size-5" />
        </div>
        <CardTitle className="font-heading text-3xl font-bold">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to continue to your PizzaHub account.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit} noValidate>
        <CardContent className="space-y-4">
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              {errorMessage}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="login-password">Password</Label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 pt-2">
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
          <div className="flex w-full items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            Or continue with
            <span className="h-px flex-1 bg-border" />
          </div>
          <GoogleSignInButton
            disabled={submitting}
            callbackURL={
              redirectTarget
                ? `/auth/callback?redirect=${encodeURIComponent(redirectTarget)}`
                : "/auth/callback"
            }
          />
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-primary hover:underline"
            >
              Create one
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-secondary/35 px-4 py-10 sm:py-14">
      <div className="pointer-events-none absolute -top-24 -left-20 size-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-5xl items-center gap-10 md:grid-cols-2 md:gap-14">
        <div className="hidden space-y-5 md:block">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/75 px-3 py-1.5 text-xs font-semibold text-primary">
            <ShieldCheck className="size-4" />
            Your neighborhood food, made easy
          </span>
          <h1 className="max-w-md text-4xl leading-tight font-bold lg:text-5xl">
            Good to have you back.
          </h1>
          <p className="max-w-md leading-relaxed text-muted-foreground">
            Pick up where you left off. Find a new favorite, check your orders,
            or manage your PizzaHub account.
          </p>
          <div className="relative aspect-[16/10] w-full max-w-md overflow-hidden rounded-2xl border border-border/80 bg-card shadow-md">
            <Image
              src="/images/hero-pizza.jpg"
              alt="Freshly baked artisan pizza on PizzaHub"
              fill
              sizes="(min-width: 768px) 448px, 100vw"
              className="object-cover"
            />
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            Explore the menu
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <Suspense
          fallback={
            <div className="h-96 w-full max-w-md animate-pulse rounded-2xl border bg-card" />
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
