"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Pizza,
  Receipt,
  ShoppingBag,
  User,
  UtensilsCrossed,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { FREE_PLAN_ITEM_LIMIT } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import type { MenuItem, VendorOrder } from "@/types";

function formatUtcDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default function VendorOverviewPage() {
  const { data: session } = authClient.useSession();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    try {
      const [menuRes, ordersRes] = await Promise.all([
        api.vendor.listMenuItems(),
        api.vendor.listOrders(),
      ]);
      setMenuItems(menuRes.data ?? []);
      setOrders(ordersRes.data ?? []);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load vendor dashboard data.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadDashboardData);
  }, [loadDashboardData]);

  const subscriptionPlan =
    session?.user?.subscriptionPlan === "premium" ? "premium" : "free";

  const totalMenuItems = menuItems.length;
  const approvedMenuItems = menuItems.filter(
    (item) => item.status === "approved",
  ).length;
  const pendingMenuItems = menuItems.filter(
    (item) => item.status === "pending",
  ).length;
  const activeApprovedCount = menuItems.filter(
    (item) => item.status === "approved" && item.isAvailable,
  ).length;

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const acceptedOrders = orders.filter((o) => o.status === "accepted").length;
  const recentOrders = orders.slice(0, 5);

  const stats = [
    {
      label: "Total Menu Items",
      value: totalMenuItems,
      icon: UtensilsCrossed,
      tone: "text-primary bg-secondary",
    },
    {
      label: "Approved Menu Items",
      value: approvedMenuItems,
      icon: CheckCircle2,
      tone: "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60",
    },
    {
      label: "Pending Menu Items",
      value: pendingMenuItems,
      icon: Clock,
      tone: "text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60",
    },
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      tone: "text-primary bg-secondary",
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      icon: Clock,
      tone: "text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60",
    },
    {
      label: "Accepted Orders",
      value: acceptedOrders,
      icon: CheckCircle2,
      tone: "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            {session?.user?.image ? (
              <AvatarImage
                src={session.user.image}
                alt={session.user.name}
              />
            ) : null}
            <AvatarFallback>
              {session?.user?.name?.trim().charAt(0).toUpperCase() || "V"}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
                Welcome back{session?.user?.name ? `, ${session.user.name}` : ""}
              </h1>
              <Badge
                variant={
                  subscriptionPlan === "premium" ? "default" : "secondary"
                }
                className="capitalize"
              >
                {subscriptionPlan} Plan
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Monitor your menu approvals, incoming customer orders, and plan
              usage.
              {subscriptionPlan === "free"
                ? ` (${activeApprovedCount}/${FREE_PLAN_ITEM_LIMIT} active approved items on Free plan)`
                : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/vendor/menu"
            className={buttonVariants({ variant: "default", size: "default" })}
          >
            <Pizza className="size-4" />
            Manage Menu
          </Link>
          <Link
            href="/vendor/orders"
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            View Orders
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          href="/vendor/menu"
          className="flex min-h-14 items-center gap-2.5 rounded-2xl border border-border/80 bg-card p-3.5 text-sm font-medium transition-[border-color,background-color,box-shadow] hover:border-primary/40 hover:bg-muted/40 hover:shadow-sm"
        >
          <Pizza className="size-4 shrink-0 text-primary" />
          <span>My Menu Items</span>
        </Link>
        <Link
          href="/vendor/orders"
          className="flex min-h-14 items-center gap-2.5 rounded-2xl border border-border/80 bg-card p-3.5 text-sm font-medium transition-[border-color,background-color,box-shadow] hover:border-primary/40 hover:bg-muted/40 hover:shadow-sm"
        >
          <ShoppingBag className="size-4 shrink-0 text-primary" />
          <span>Order Queue</span>
        </Link>
        <Link
          href="/vendor/transactions"
          className="flex min-h-14 items-center gap-2.5 rounded-2xl border border-border/80 bg-card p-3.5 text-sm font-medium transition-[border-color,background-color,box-shadow] hover:border-primary/40 hover:bg-muted/40 hover:shadow-sm"
        >
          <Receipt className="size-4 shrink-0 text-primary" />
          <span>Transactions</span>
        </Link>
        <Link
          href="/vendor/profile"
          className="flex min-h-14 items-center gap-2.5 rounded-2xl border border-border/80 bg-card p-3.5 text-sm font-medium transition-[border-color,background-color,box-shadow] hover:border-primary/40 hover:bg-muted/40 hover:shadow-sm"
        >
          <User className="size-4 shrink-0 text-primary" />
          <span>Profile Settings</span>
        </Link>
      </div>

      {/* Statistics & Recent Orders */}
      {loading ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Card key={idx}>
                <CardContent className="space-y-2 py-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-8 w-12" />
                </CardContent>
              </Card>
            ))}
          </div>
          <TableSkeleton rows={4} columns={4} />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboardData} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label}>
                  <CardContent className="flex items-center justify-between gap-2 py-4">
                    <div>
                      <p className="max-w-36 text-xs leading-snug font-medium text-muted-foreground">
                        {stat.label}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {stat.value}
                      </p>
                    </div>
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}
                    >
                      <Icon className="size-5" />
                    </span>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {subscriptionPlan === "free" ? (
            <Card className="border-primary/25 bg-secondary/40">
              <CardContent className="flex flex-col justify-between gap-4 py-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <CreditCard className="size-4 text-primary" />
                    Free Plan Limit: {activeApprovedCount} /{" "}
                    {FREE_PLAN_ITEM_LIMIT} active approved items
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Upgrade to Premium to publish unlimited approved menu items.
                  </p>
                </div>
                <Link
                  href="/vendor/subscription"
                  className={buttonVariants({ variant: "default", size: "sm" })}
                >
                  View Subscription
                </Link>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-lg font-semibold">
                Recent Orders
              </CardTitle>
              <Link
                href="/vendor/orders"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Manage orders
                <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {recentOrders.length === 0 ? (
                <EmptyState
                  title="No customer orders yet"
                  description="Once your menu items are approved and customers place orders, they will appear here."
                  action={
                    <Link
                      href="/vendor/menu"
                      className={buttonVariants({ variant: "outline" })}
                    >
                      View My Menu Items
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y">
                  {recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="truncate font-medium text-foreground">
                          {order.item?.itemName ?? "Menu Item"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          Customer:{" "}
                          {order.customer?.name ||
                            order.customer?.email ||
                            "Customer"}{" "}
                          &middot; Delivery:{" "}
                          {formatUtcDate(order.deliveryDate)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        {typeof order.item?.price === "number" ? (
                          <span className="text-sm font-semibold text-primary">
                            ৳{order.item.price.toFixed(2)}
                          </span>
                        ) : null}
                        <StatusBadge status={order.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
