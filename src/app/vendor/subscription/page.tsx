"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Check,
  CreditCard,
  Crown,
  Loader2,
  Pizza,
  Receipt,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { FREE_PLAN_ITEM_LIMIT } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import type { MenuItem } from "@/types";

export default function VendorSubscriptionPage() {
  const { data: session, isPending: sessionPending } = authClient.useSession();

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  const loadMenuSummary = useCallback(async () => {
    setLoadingMenu(true);
    setMenuError(null);
    try {
      const response = await api.vendor.listMenuItems();
      setMenuItems(response.data ?? []);
    } catch (err) {
      setMenuError(
        err instanceof ApiError
          ? err.message
          : "Failed to load your menu usage.",
      );
    } finally {
      setLoadingMenu(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMenuSummary();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadMenuSummary]);

  const user = session?.user;
  const currentPlan =
    user?.subscriptionPlan === "premium" ? "premium" : "free";
  const subscriptionStatus = user?.subscriptionStatus || "Not available";
  const isPremium = currentPlan === "premium";

  const activeApprovedCount = menuItems.filter(
    (item) => item.status === "approved" && item.isAvailable,
  ).length;

  const handleUpgrade = async () => {
    if (upgrading || isPremium) return;
    setUpgrading(true);

    try {
      const response = await api.vendor.createCheckoutSession();
      const checkoutUrl = response.data?.checkoutUrl;

      if (!checkoutUrl) {
        toast.error("Stripe checkout URL was not returned. Please try again.");
        return;
      }

      window.location.assign(checkoutUrl);
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Failed to start Stripe checkout. Please try again.",
      );
    } finally {
      setUpgrading(false);
    }
  };

  if (sessionPending) {
    return (
      <div className="space-y-7">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
            Subscription &amp; Plan
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View your current vendor plan and upgrade to Premium via Stripe
            Checkout.
          </p>
        </div>

        <Link
          href="/vendor/transactions"
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <Receipt className="size-4" />
          Transaction History
        </Link>
      </div>

      {/* Current Plan Summary */}
      <Card className="border-primary/20 bg-secondary/20">
        <CardContent className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                Current Plan:
              </span>
              <Badge
                variant={isPremium ? "default" : "secondary"}
                className="gap-1 capitalize"
              >
                {isPremium ? <Crown className="size-3" /> : null}
                {currentPlan} Plan
              </Badge>
              <Badge variant="outline" className="capitalize">
                Status: {subscriptionStatus}
              </Badge>
            </div>

            {loadingMenu ? (
              <Skeleton className="h-4 w-64" />
            ) : !menuError ? (
              <p className="text-sm text-muted-foreground">
                Active approved menu items:{" "}
                <strong className="text-foreground">
                  {activeApprovedCount}
                </strong>
                {isPremium
                  ? " (Unlimited capacity on Premium)"
                  : ` / ${FREE_PLAN_ITEM_LIMIT} on Free plan`}
              </p>
            ) : null}
          </div>

          <Link
            href="/vendor/menu"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <Pizza className="size-4" />
            Manage Menu Items
          </Link>
        </CardContent>
      </Card>

      {menuError ? (
        <ErrorState message={menuError} onRetry={loadMenuSummary} />
      ) : null}

      {/* Pricing Plans */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
        {/* Free Plan */}
        <Card
          className={
            !isPremium
              ? "border-primary/40 ring-1 ring-primary/15"
              : "opacity-90"
          }
        >
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xl font-bold">Free Plan</CardTitle>
              {!isPremium ? (
                <Badge variant="secondary">Current Plan</Badge>
              ) : null}
            </div>
            <CardDescription>
              Standard starter tier for new PizzaHub vendors.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex-1 space-y-4">
            <p className="text-3xl font-bold text-foreground">
              ৳0.00
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                / forever
              </span>
            </p>

            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Up to {FREE_PLAN_ITEM_LIMIT} approved &amp; available menu
                  items
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>Submit dishes for admin approval with image uploads</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>Accept or reject incoming customer orders</span>
              </li>
            </ul>
          </CardContent>

          <CardFooter>
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled
            >
              {!isPremium ? "Active Plan" : "Included Base Tier"}
            </Button>
          </CardFooter>
        </Card>

        {/* Premium Plan */}
        <Card
          className={
            isPremium
              ? "border-primary ring-2 ring-primary/20"
              : "border-primary/30 bg-secondary/20"
          }
        >
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-xl font-bold">
                <Crown className="size-5 text-primary" />
                Premium Plan
              </CardTitle>
              {isPremium ? (
                <Badge variant="default">Current Plan</Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <Sparkles className="size-3 text-primary" />
                  Recommended
                </Badge>
              )}
            </div>
            <CardDescription>
              Built for growing kitchens listing more than{" "}
              {FREE_PLAN_ITEM_LIMIT} menu items.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex-1 space-y-4">
            <div>
              <p className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                $49.99
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Recurring subscription billed securely via Stripe Checkout.
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Unlimited approved &amp; available menu items (removes the{" "}
                  {FREE_PLAN_ITEM_LIMIT}-item Free cap)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>Full order management and menu publishing access</span>
              </li>
            </ul>
          </CardContent>

          <CardFooter>
            {isPremium ? (
              <Button type="button" className="w-full" disabled>
                <Crown className="size-4" />
                Premium Active
              </Button>
            ) : (
              <Button
                type="button"
                className="w-full"
                onClick={handleUpgrade}
                disabled={upgrading}
              >
                {upgrading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4" />
                    Upgrade to Premium
                  </>
                )}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
