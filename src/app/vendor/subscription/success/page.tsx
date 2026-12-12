"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Crown,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageSkeleton } from "@/components/shared/loading-state";

function SubscriptionSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const { data: session, isPending, refetch } = authClient.useSession();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const handleRefreshStatus = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshError(null);
    try {
      await refetch();
      router.refresh();
      toast.success("Subscription status refreshed.");
    } catch {
      const msg = "Failed to refresh subscription status. Please try again.";
      setRefreshError(msg);
      toast.error(msg);
    } finally {
      setRefreshing(false);
    }
  };

  const isPremium = session?.user?.subscriptionPlan === "premium";
  const subscriptionStatus =
    session?.user?.subscriptionStatus || "Not available";

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <Card className="border-border/80 shadow-md">
        <CardContent className="space-y-5 py-8 text-center sm:p-10">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            {isPending ? (
              <Loader2 className="size-7 animate-spin" />
            ) : isPremium ? (
              <CheckCircle2 className="size-7 text-emerald-600" />
            ) : (
              <Clock className="size-7 text-amber-600" />
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
              {isPremium
                ? "Premium Subscription Active"
                : "Returned from Stripe Checkout"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isPremium
                ? "Your payment has been confirmed by the backend and your Premium plan is active."
                : "Thank you for completing Checkout. Your subscription activates automatically as soon as the Stripe webhook confirms payment."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge
              variant={isPremium ? "default" : "secondary"}
              className="gap-1 capitalize"
            >
              {isPremium ? <Crown className="size-3" /> : null}
              Plan: {session?.user?.subscriptionPlan ?? "free"}
            </Badge>
            <Badge variant="outline" className="capitalize">
              Status: {subscriptionStatus}
            </Badge>
          </div>

          {refreshError ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              {refreshError}
            </div>
          ) : null}

          {sessionId ? (
            <p className="truncate rounded-lg bg-muted/50 px-3 py-2 font-mono text-xs text-muted-foreground">
              Checkout Session: {sessionId}
            </p>
          ) : null}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleRefreshStatus}
              disabled={refreshing || isPending}
            >
              <RefreshCw
                className={`size-4 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Refreshing..." : "Refresh Plan Status"}
            </Button>
            <Link
              href="/vendor/subscription"
              className={buttonVariants({ variant: "default" })}
            >
              Back to Subscription
            </Link>
            <Link
              href="/vendor/transactions"
              className={buttonVariants({ variant: "ghost" })}
            >
              View Transactions
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function VendorSubscriptionSuccessPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SubscriptionSuccessContent />
    </Suspense>
  );
}
