"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Eye,
  MapPin,
  MessageSquare,
  Pizza,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import type { CustomerOrder, OrderStatus } from "@/types";

type StatusFilter = "all" | OrderStatus;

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

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detailOrder, setDetailOrder] = useState<CustomerOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CustomerOrder | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.customer.listOrders();
      setOrders(response.data ?? []);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load your orders.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadOrders);
  }, [loadOrders]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancelTarget.status !== "pending" || cancelling) {
      return;
    }
    setCancelling(true);
    try {
      const response = await api.customer.cancelOrder(cancelTarget._id);
      toast.success(response.message || "Order cancelled successfully.");
      const cancelledId = cancelTarget._id;
      setCancelTarget(null);
      if (detailOrder?._id === cancelledId) {
        setDetailOrder(null);
      }
      await loadOrders();
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Unable to cancel order. Please try again.";
      toast.error(msg);
    } finally {
      setCancelling(false);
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
            My Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track order status, review delivery details, or cancel pending
            orders.
          </p>
        </div>
        <Link
          href="/customer/menu"
          className={buttonVariants({ variant: "default", size: "default" })}
        >
          <Pizza className="size-4" />
          Browse Menu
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

      {/* Content */}
      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          title={
            statusFilter === "all"
              ? "No orders yet"
              : `No ${statusFilter} orders`
          }
          description={
            statusFilter === "all"
              ? "When you place an order from the menu, it will appear here."
              : "Try selecting another status filter to view your orders."
          }
          action={
            statusFilter === "all" ? (
              <Link
                href="/customer/menu"
                className={buttonVariants({ variant: "default" })}
              >
                Browse Available Menu
              </Link>
            ) : (
              <Button variant="outline" onClick={() => setStatusFilter("all")}>
                Show All Orders
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const itemImage = order.item?.images?.[0];
            const vendorLabel =
              order.vendor?.businessName ||
              order.vendor?.name ||
              "Local Kitchen";

            return (
              <Card key={order._id} className="overflow-hidden border-border/80">
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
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
                          <Store className="size-3.5 text-primary" />
                          {vendorLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="size-3.5 text-primary" />
                          Delivery: {formatUtcDate(order.deliveryDate)}
                        </span>
                      </div>

                      <p className="flex items-start gap-1 text-xs text-muted-foreground">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span className="line-clamp-1">
                          {order.deliveryAddress}
                        </span>
                      </p>

                      <p className="text-[11px] text-muted-foreground">
                        Ordered on {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-row items-center justify-between gap-3 border-t pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    {typeof order.item?.price === "number" ? (
                      <span className="text-base font-bold text-primary">
                        ৳{order.item.price.toFixed(2)}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailOrder(order)}
                      >
                        <Eye className="size-3.5" />
                        Details
                      </Button>

                      {order.status === "pending" ? (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => setCancelTarget(order)}
                        >
                          <XCircle className="size-3.5" />
                          Cancel
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Order Details Dialog */}
      <Dialog
        open={Boolean(detailOrder)}
        onOpenChange={(open) => {
          if (!open) setDetailOrder(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              Review full item, vendor, and delivery information for this order.
            </DialogDescription>
          </DialogHeader>

          {detailOrder ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-start justify-between gap-3 rounded-lg border bg-muted/40 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md border bg-muted">
                    {detailOrder.item?.images?.[0] ? (
                      <Image
                        src={detailOrder.item.images[0]}
                        alt={detailOrder.item.itemName}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <Pizza className="size-5 opacity-40" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {detailOrder.item?.itemName ?? "Menu Item"}
                    </p>
                    {detailOrder.item?.category ? (
                      <p className="text-xs text-muted-foreground">
                        {CATEGORY_LABELS[detailOrder.item.category] ??
                          detailOrder.item.category}
                      </p>
                    ) : null}
                    {typeof detailOrder.item?.price === "number" ? (
                      <p className="mt-0.5 font-bold text-primary">
                        ৳{detailOrder.item.price.toFixed(2)}
                      </p>
                    ) : null}
                  </div>
                </div>
                <StatusBadge status={detailOrder.status} />
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Vendor</p>
                  <p className="font-medium text-foreground">
                    {detailOrder.vendor?.businessName ||
                      detailOrder.vendor?.name ||
                      "Local Kitchen"}
                  </p>
                  {detailOrder.vendor?.email ? (
                    <p className="text-xs text-muted-foreground">
                      {detailOrder.vendor.email}
                    </p>
                  ) : null}
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Delivery Date</p>
                  <p className="font-medium text-foreground">
                    {formatUtcDate(detailOrder.deliveryDate)}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">
                    Delivery Address
                  </p>
                  <p className="font-medium text-foreground">
                    {detailOrder.deliveryAddress}
                  </p>
                </div>

                {detailOrder.message ? (
                  <div className="sm:col-span-2">
                    <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MessageSquare className="size-3" />
                      Special Instructions
                    </p>
                    <p className="mt-0.5 text-foreground">
                      {detailOrder.message}
                    </p>
                  </div>
                ) : null}

                <div>
                  <p className="text-xs text-muted-foreground">Placed On</p>
                  <p className="text-xs font-medium text-foreground">
                    {formatDateTime(detailOrder.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-xs font-medium text-foreground">
                    {formatDateTime(detailOrder.updatedAt)}
                  </p>
                </div>
              </div>

              <DialogFooter>
                {detailOrder.status === "pending" ? (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setCancelTarget(detailOrder)}
                  >
                    <XCircle className="size-4" />
                    Cancel Order
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDetailOrder(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelling) {
            setCancelTarget(null);
          }
        }}
        title="Cancel this order?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel your pending order for "${cancelTarget.item?.itemName ?? "this item"}" scheduled for ${formatUtcDate(cancelTarget.deliveryDate)}? This action cannot be undone.`
            : ""
        }
        confirmLabel="Yes, Cancel Order"
        cancelLabel="Keep Order"
        variant="destructive"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
