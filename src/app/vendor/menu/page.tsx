"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  MapPin,
  Pencil,
  Pizza,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { CATEGORY_LABELS, FREE_PLAN_ITEM_LIMIT } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { CardGridSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { MenuFormDialog } from "@/components/vendor/menu-form-dialog";
import type { MenuItem, MenuStatus } from "@/types";

type StatusFilter = "all" | Extract<MenuStatus, "pending" | "approved" | "rejected">;

export default function VendorMenuPage() {
  const { data: session } = authClient.useSession();

  const [items, setItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadMenuItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.vendor.listMenuItems();
      setItems(response.data ?? []);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load your menu items.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadMenuItems();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadMenuItems]);

  const handleAddClick = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const handleEditClick = (item: MenuItem) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    if (togglingId) return;
    setTogglingId(item._id);
    const nextAvailable = !item.isAvailable;

    try {
      const response = await api.menu.update(item._id, {
        isAvailable: nextAvailable,
      });
      toast.success(
        response.message ||
          (nextAvailable ? "Item marked available." : "Item marked unavailable."),
      );
      setItems((prev) =>
        prev.map((existing) =>
          existing._id === item._id
            ? { ...existing, isAvailable: nextAvailable }
            : existing,
        ),
      );
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Failed to update availability.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const response = await api.menu.remove(deleteTarget._id);
      toast.success(response.message || "Menu item deleted successfully.");
      const deletedId = deleteTarget._id;
      setDeleteTarget(null);
      setItems((prev) => prev.filter((item) => item._id !== deletedId));
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Failed to delete menu item.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const subscriptionPlan =
    session?.user?.subscriptionPlan === "premium" ? "premium" : "free";
  const activeApprovedCount = items.filter(
    (item) => item.status === "approved" && item.isAvailable,
  ).length;

  const counts = {
    all: items.length,
    approved: items.filter((i) => i.status === "approved").length,
    pending: items.filter((i) => i.status === "pending").length,
    rejected: items.filter((i) => i.status === "rejected").length,
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) {
      return false;
    }
    if (normalizedSearch) {
      return (
        item.itemName.toLowerCase().includes(normalizedSearch) ||
        item.location.toLowerCase().includes(normalizedSearch)
      );
    }
    return true;
  });

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
            My Menu Items
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, and manage availability for your PizzaHub listings.
          </p>
        </div>

        <Button type="button" onClick={handleAddClick}>
          <Plus className="size-4" />
          Add Menu Item
        </Button>
      </div>

      {/* Free Plan Notice */}
      {subscriptionPlan === "free" ? (
        <Card className="border-primary/20 bg-secondary/40">
          <CardContent className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <CreditCard className="size-4 shrink-0 text-primary" />
              <span>
                Free Plan allows up to{" "}
                <strong>{FREE_PLAN_ITEM_LIMIT}</strong> active approved items (
                {activeApprovedCount}/{FREE_PLAN_ITEM_LIMIT} currently active).
              </span>
            </div>
            <Link
              href="/vendor/subscription"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Upgrade to Premium
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {/* Filter & Search Bar */}
      {!loading && !error && items.length > 0 ? (
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <Tabs
            value={statusFilter}
            onValueChange={(val) => setStatusFilter(val as StatusFilter)}
          >
            <TabsList className="flex h-auto flex-wrap justify-start gap-1">
              <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
              <TabsTrigger value="approved">
                Approved ({counts.approved})
              </TabsTrigger>
              <TabsTrigger value="pending">
                Pending ({counts.pending})
              </TabsTrigger>
              <TabsTrigger value="rejected">
                Rejected ({counts.rejected})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Filter by name or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      ) : null}

      {/* List */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadMenuItems} />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title={
            items.length === 0
              ? "No menu items yet"
              : "No matching menu items"
          }
          description={
            items.length === 0
              ? "Add your first pizza, side, or beverage to submit it for admin approval."
              : "Try adjusting your status tab or search filter."
          }
          action={
            items.length === 0 ? (
              <Button type="button" onClick={handleAddClick}>
                <Plus className="size-4" />
                Add Menu Item
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStatusFilter("all");
                  setSearch("");
                }}
              >
                Clear Filters
              </Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => {
            const primaryImage = item.images?.[0];
            const isToggling = togglingId === item._id;

            return (
              <Card
                key={item._id}
                className="group/card flex h-full flex-col justify-between overflow-hidden pt-0 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg"
              >
                <div>
                  <div className="relative aspect-4/3 w-full overflow-hidden bg-secondary/60">
                    {primaryImage ? (
                      <Image
                        src={primaryImage}
                        alt={item.itemName}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover/card:scale-[1.035]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <Pizza className="size-10 opacity-40" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <Badge
                        variant="secondary"
                        className="bg-background/90 text-foreground shadow-xs backdrop-blur-xs"
                      >
                        {CATEGORY_LABELS[item.category] ?? item.category}
                      </Badge>
                    </div>
                    <div className="absolute top-3 right-3">
                      <StatusBadge status={item.status} />
                    </div>
                  </div>

                  <CardContent className="space-y-3 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="line-clamp-1 font-heading text-xl font-semibold text-foreground">
                        {item.itemName}
                      </h2>
                      <span className="shrink-0 text-base font-bold text-primary">
                        ৳{item.price.toFixed(2)}
                      </span>
                    </div>

                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="inline-flex min-w-0 items-center gap-1">
                        <MapPin className="size-3.5 shrink-0 text-primary" />
                        <span className="truncate">{item.location}</span>
                      </span>
                      <Badge
                        variant={item.isAvailable ? "outline" : "secondary"}
                        className="shrink-0 text-[11px]"
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                  </CardContent>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t bg-muted/30 px-4 py-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={isToggling}
                    onClick={() => handleToggleAvailability(item)}
                  >
                    {isToggling
                      ? "Updating..."
                      : item.isAvailable
                        ? "Mark Unavailable"
                        : "Mark Available"}
                  </Button>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => handleEditClick(item)}
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="xs"
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <MenuFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initialItem={editingItem}
        onSuccess={() => {
          void loadMenuItems();
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeleteTarget(null);
          }
        }}
        title="Delete menu item?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.itemName}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        variant="destructive"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
