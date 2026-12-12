"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  MapPin,
  Pizza,
  Search,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import type { MenuItem, MenuStatus } from "@/types";

type StatusFilter =
  | "all"
  | Extract<MenuStatus, "pending" | "approved" | "rejected">;

interface ModerationAction {
  item: MenuItem;
  status: "approved" | "rejected";
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [pendingAction, setPendingAction] =
    useState<ModerationAction | null>(null);
  const [updating, setUpdating] = useState(false);

  const requestSeqRef = useRef(0);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadMenuItems = useCallback(async () => {
    const requestId = ++requestSeqRef.current;
    setLoading(true);
    setError(null);

    try {
      const response = await api.admin.listMenuItems({
        search: debouncedSearch || undefined,
      });

      if (requestId !== requestSeqRef.current) return;
      setItems(response.data ?? []);
    } catch (err) {
      if (requestId !== requestSeqRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load admin menu items.",
      );
    } finally {
      if (requestId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [debouncedSearch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMenuItems();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadMenuItems]);

  const isSearchPending = searchInput.trim() !== debouncedSearch;
  const isBusyLoading = loading || isSearchPending;

  const handleConfirmModeration = async () => {
    if (!pendingAction || updating || isSearchPending) return;
    setUpdating(true);

    try {
      const response = await api.admin.updateMenuItemStatus(
        pendingAction.item._id,
        pendingAction.status,
      );
      toast.success(
        response.message || `Menu item ${pendingAction.status} successfully.`,
      );
      const moderatedId = pendingAction.item._id;
      setPendingAction(null);
      if (detailItem?._id === moderatedId) {
        setDetailItem(null);
      }
      await loadMenuItems();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Failed to update menu item status.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const counts = {
    all: items.length,
    pending: items.filter((item) => item.status === "pending").length,
    approved: items.filter((item) => item.status === "approved").length,
    rejected: items.filter((item) => item.status === "rejected").length,
  };

  const filteredItems =
    statusFilter === "all"
      ? items
      : items.filter((item) => item.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Menu Management
            </h1>
            {!isBusyLoading && !error ? (
              <Badge variant="secondary">{counts.all} total</Badge>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Review submitted menu items and approve or reject pending listings.
          </p>
        </div>

        <Link
          href="/admin"
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <ArrowLeft className="size-4" />
          Back to Overview
        </Link>
      </div>

      {/* Status Filters & Search */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <Tabs
          value={statusFilter}
          onValueChange={(val) => setStatusFilter(val as StatusFilter)}
        >
          <TabsList className="flex h-auto flex-wrap justify-start gap-1">
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({counts.pending})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({counts.approved})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({counts.rejected})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by menu item name..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search menu items"
            className="pl-9"
          />
        </div>
      </div>

      {/* Content */}
      {isBusyLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadMenuItems} />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title={
            debouncedSearch
              ? "No matching menu items"
              : statusFilter === "all"
                ? "No menu items submitted yet"
                : `No ${statusFilter} menu items`
          }
          description={
            debouncedSearch
              ? "Try a different search keyword or clear your filter."
              : "Submitted items matching this status will appear here."
          }
          action={
            debouncedSearch || statusFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setStatusFilter("all");
                }}
              >
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Vendor ID</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Availability</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => {
                const thumb = item.images?.[0];
                return (
                  <TableRow key={item._id}>
                    <TableCell>
                      <div className="flex min-w-44 items-center gap-3">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-md border bg-muted">
                          {thumb ? (
                            <Image
                              src={thumb}
                              alt={item.itemName}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                              <Pizza className="size-4 opacity-40" />
                            </div>
                          )}
                        </div>
                        <span className="truncate font-medium text-foreground">
                          {item.itemName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {CATEGORY_LABELS[item.category] ?? item.category}
                    </TableCell>
                    <TableCell className="max-w-28 truncate font-mono text-xs text-muted-foreground">
                      {item.vendorId}
                    </TableCell>
                    <TableCell className="font-semibold text-primary">
                      ৳{item.price.toFixed(2)}
                    </TableCell>
                    <TableCell className="max-w-32 truncate text-xs text-muted-foreground">
                      {item.location}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={item.isAvailable ? "outline" : "secondary"}
                        className="text-[11px]"
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(item.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => setDetailItem(item)}
                        >
                          <Eye className="size-3.5" />
                          Details
                        </Button>
                        {item.status === "pending" ? (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              onClick={() =>
                                setPendingAction({ item, status: "approved" })
                              }
                              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
                            >
                              <CheckCircle2 className="size-3.5" />
                              Approve
                            </Button>
                            <Button
                              type="button"
                              variant="destructive"
                              size="xs"
                              onClick={() =>
                                setPendingAction({ item, status: "rejected" })
                              }
                            >
                              <XCircle className="size-3.5" />
                              Reject
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Menu Item Details Dialog */}
      <Dialog
        open={Boolean(detailItem)}
        onOpenChange={(open) => {
          if (!open) setDetailItem(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Menu Item Details</DialogTitle>
            <DialogDescription>
              Inspect full submission information before moderating this item.
            </DialogDescription>
          </DialogHeader>

          {detailItem ? (
            <div className="space-y-4 text-sm">
              {detailItem.images && detailItem.images.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {detailItem.images.map((url, idx) => (
                    <div
                      key={url + idx}
                      className="relative aspect-4/3 overflow-hidden rounded-lg border bg-muted"
                    >
                      <Image
                        src={url}
                        alt={`${detailItem.itemName} image ${idx + 1}`}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-32 items-center justify-center rounded-lg border bg-muted text-muted-foreground">
                  <Pizza className="size-8 opacity-40" />
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {detailItem.itemName}
                  </h3>
                  <p className="text-base font-bold text-primary">
                    ৳{detailItem.price.toFixed(2)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={detailItem.status} />
                  <Badge
                    variant={detailItem.isAvailable ? "outline" : "secondary"}
                  >
                    {detailItem.isAvailable ? "Available" : "Unavailable"}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="font-medium text-foreground">
                    {CATEGORY_LABELS[detailItem.category] ??
                      detailItem.category}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="font-medium text-foreground">
                    {formatDate(detailItem.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="inline-flex items-center gap-1 font-medium text-foreground">
                    <MapPin className="size-3.5 text-primary" />
                    {detailItem.location}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Vendor ID</p>
                  <p className="truncate font-mono text-xs text-foreground">
                    {detailItem.vendorId}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Description</p>
                  <p className="mt-0.5 leading-relaxed text-foreground">
                    {detailItem.description}
                  </p>
                </div>
              </div>

              <DialogFooter>
                {detailItem.status === "pending" ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setPendingAction({
                          item: detailItem,
                          status: "approved",
                        })
                      }
                      className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-800 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="size-4" />
                      Approve
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() =>
                        setPendingAction({
                          item: detailItem,
                          status: "rejected",
                        })
                      }
                    >
                      <XCircle className="size-4" />
                      Reject
                    </Button>
                  </>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDetailItem(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Approve / Reject Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !updating) {
            setPendingAction(null);
          }
        }}
        title={
          pendingAction?.status === "approved"
            ? "Approve this menu item?"
            : "Reject this menu item?"
        }
        description={
          pendingAction
            ? `This will change the moderation status of "${pendingAction.item.itemName}" from pending to ${pendingAction.status}. ${
                pendingAction.status === "approved"
                  ? "The backend will also enforce the vendor's Free plan limit (3 active approved items)."
                  : "The vendor will see this item marked as rejected."
              }`
            : ""
        }
        confirmLabel={
          pendingAction?.status === "approved"
            ? "Yes, Approve"
            : "Yes, Reject"
        }
        cancelLabel="Cancel"
        variant={
          pendingAction?.status === "approved" ? "default" : "destructive"
        }
        loading={updating}
        onConfirm={handleConfirmModeration}
      />
    </div>
  );
}
