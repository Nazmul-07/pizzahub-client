"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Pizza,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import type { CustomerOrder } from "@/types";

function formatDeliveryDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default function CustomerOverviewPage() {
  const { data: session } = authClient.useSession();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.customer.listOrders();
      setOrders(response.data ?? []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load your orders.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    api.customer
      .listOrders()
      .then((response) => {
        if (active) setOrders(response.data ?? []);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load your orders.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const acceptedOrders = orders.filter((o) => o.status === "accepted").length;
  const closedOrders = orders.filter(
    (o) => o.status === "cancelled" || o.status === "rejected",
  ).length;
  const recentOrders = orders.slice(0, 5);

  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      tone: "text-primary bg-secondary",
    },
    {
      label: "Pending",
      value: pendingOrders,
      icon: Clock,
      tone: "text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60",
    },
    {
      label: "Accepted",
      value: acceptedOrders,
      icon: CheckCircle2,
      tone: "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60",
    },
    {
      label: "Cancelled / Rejected",
      value: closedOrders,
      icon: XCircle,
      tone: "text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-950/60",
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
              {session?.user?.name?.trim().charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
              Welcome back{session?.user?.name ? `, ${session.user.name}` : ""}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Track your active pizza orders and browse dishes from local
              kitchens.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/customer/menu"
            className={buttonVariants({ variant: "default", size: "default" })}
          >
            <Pizza className="size-4" />
            Browse Menu
          </Link>
          <Link
            href="/customer/orders"
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            My Orders
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Card key={idx}>
              <CardContent className="space-y-2 py-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-12" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label}>
                  <CardContent className="flex items-center justify-between gap-2 py-4">
                    <div>
                      <p className="max-w-32 text-xs leading-snug font-medium text-muted-foreground">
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

          {/* Recent Orders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-lg font-semibold">
                Recent Orders
              </CardTitle>
              <Link
                href="/customer/orders"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {recentOrders.length === 0 ? (
                <EmptyState
                  title="No orders placed yet"
                  description="Browse the PizzaHub menu and place your first order."
                  action={
                    <Link
                      href="/customer/menu"
                      className={buttonVariants({ variant: "default" })}
                    >
                      Browse Available Menu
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
                          {order.vendor?.businessName ||
                            order.vendor?.name ||
                            "Local Kitchen"}{" "}
                          &middot; Delivery:{" "}
                          {formatDeliveryDate(order.deliveryDate)}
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

      {loading ? <TableSkeleton rows={3} columns={4} /> : null}
    </div>
  );
}
