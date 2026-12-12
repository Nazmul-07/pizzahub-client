"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Pizza,
  User as UserIcon,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import type { OrderStatus, VendorOrder } from "@/types";

type StatusFilter = "all" | OrderStatus;

interface PendingOrderAction {
  order: VendorOrder;
  status: "accepted" | "rejected";
}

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

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [pendingAction, setPendingAction] = useState<PendingOrderAction | null>(
    null,
  );
  const [updating, setUpdating] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.vendor.listOrders();
      setOrders(response.data ?? []);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load vendor orders.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    let active = true;

    api.vendor
      .listOrders()
      .then((response) => {
        if (!active) return;

        setOrders(response.data ?? []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;

        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load vendor orders.",
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleConfirmAction = async () => {
    if (!pendingAction || updating) return;

    setUpdating(true);

    try {
      const response = await api.vendor.updateOrderStatus(
        pendingAction.order._id,
        pendingAction.status,
      );

      toast.success(
        response.message || `Order ${pendingAction.status} successfully.`,
      );

      setPendingAction(null);
      await loadOrders();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Failed to update order status.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const counts: Record<StatusFilter, number> = {
    all: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    accepted: orders.filter((o) => o.status === "accepted").length,
    rejected: orders.filter((o) => o.status === "rejected").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  };

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
            Order Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review incoming customer orders and accept or reject pending
            requests.
          </p>
        </div>

        <Link
          href="/vendor/menu"
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <Pizza className="size-4" />
          Manage Menu
        </Link>
      </div>

      {/* Status Filter Tabs */}
      {!loading && !error && orders.length > 0 ? (
        <Tabs
          value={statusFilter}
          onValueChange={(val) => setStatusFilter(val as StatusFilter)}
        >
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({counts.pending})
            </TabsTrigger>
            <TabsTrigger value="accepted">
              Accepted ({counts.accepted})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({counts.rejected})
            </TabsTrigger>
            <TabsTrigger value="cancelled">
              Cancelled ({counts.cancelled})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      ) : null}

      {/* Orders List */}
      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          title={
            statusFilter === "all"
              ? "No orders received yet"
              : `No ${statusFilter} orders`
          }
          description={
            statusFilter === "all"
              ? "Customer orders for your approved menu items will appear here."
              : "Try selecting another status tab to view orders."
          }
          action={
            statusFilter === "all" ? (
              <Link
                href="/vendor/menu"
                className={buttonVariants({ variant: "outline" })}
              >
                View My Menu Items
              </Link>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStatusFilter("all")}
              >
                Show All Orders
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const itemImage = order.item?.images?.[0];
            const customerName = order.customer?.name || "Customer";
            const customerEmail = order.customer?.email;

            return (
              <Card key={order._id} className="overflow-hidden border-border/80">
                <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
                      {itemImage ? (
                        <Image
                          src={itemImage}
                          alt={order.item?.itemName ?? "Order item"}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <Pizza className="size-6 opacity-40" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-semibold text-foreground">
                          {order.item?.itemName ?? "Menu Item"}
                        </h2>
                        <StatusBadge status={order.status} />
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <UserIcon className="size-3.5 text-primary" />
                          {customerName}
                        </span>

                        {customerEmail ? (
                          <span className="inline-flex items-center gap-1">
                            <Mail className="size-3.5 text-primary" />
                            {customerEmail}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="size-3.5 text-primary" />
                          Delivery: {formatUtcDate(order.deliveryDate)}
                        </span>

                        <span className="inline-flex items-start gap-1">
                          <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          <span>{order.deliveryAddress}</span>
                        </span>
                      </div>

                      {order.message ? (
                        <p className="flex items-start gap-1.5 rounded-md bg-muted/50 px-2.5 py-1.5 text-xs text-foreground">
                          <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          <span>{order.message}</span>
                        </p>
                      ) : null}

                      <p className="text-[11px] text-muted-foreground">
                        Ordered on {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-row items-center justify-between gap-3 border-t pt-3 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                    {typeof order.item?.price === "number" ? (
                      <span className="text-base font-bold text-primary">
                        ৳{order.item.price.toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}

                    {order.status === "pending" ? (
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setPendingAction({ order, status: "accepted" })
                          }
                          className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
                        >
                          <CheckCircle2 className="size-3.5" />
                          Accept
                        </Button>

                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() =>
                            setPendingAction({ order, status: "rejected" })
                          }
                        >
                          <XCircle className="size-3.5" />
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Accept / Reject Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !updating) {
            setPendingAction(null);
          }
        }}
        title={
          pendingAction?.status === "accepted"
            ? "Accept this order?"
            : "Reject this order?"
        }
        description={
          pendingAction
            ? `Are you sure you want to ${
                pendingAction.status === "accepted" ? "accept" : "reject"
              } the order for "${pendingAction.order.item?.itemName ?? "this item"}" from ${
                pendingAction.order.customer?.name || "the customer"
              }? This action cannot be undone.`
            : ""
        }
        confirmLabel={
          pendingAction?.status === "accepted"
            ? "Yes, Accept Order"
            : "Yes, Reject Order"
        }
        cancelLabel="Cancel"
        variant={
          pendingAction?.status === "accepted" ? "default" : "destructive"
        }
        loading={updating}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
