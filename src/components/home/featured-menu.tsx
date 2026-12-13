"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { PlaceOrderDialog } from "@/components/customer/place-order-dialog";
import { buttonVariants } from "@/components/ui/button";
import { MenuItemCardActions } from "@/components/menu/menu-item-card-actions";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { useMenuOrderAccess } from "@/components/menu/use-menu-order-access";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { CardGridSkeleton } from "@/components/shared/loading-state";
import type { MenuItem } from "@/types";

export function FeaturedMenu() {
  const { isCustomer } = useMenuOrderAccess();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleOrderClick = (item: MenuItem) => {
    if (!isCustomer) return;
    setSelectedItem(item);
    setOrderDialogOpen(true);
  };

  const loadFeatured = useCallback(
    () => api.menu.list({ limit: 6, sort: "desc", page: 1 }),
    [],
  );

  useEffect(() => {
    let active = true;

    void loadFeatured()
      .then((response) => {
        if (!active) return;
        setItems(response.data ?? []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load featured menu items.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadFeatured]);

  const retryFeatured = useCallback(() => {
    setLoading(true);
    void loadFeatured()
      .then((response) => {
        setItems(response.data ?? []);
        setError(null);
      })
      .catch((err: unknown) => {
        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load featured menu items.",
        );
      })
      .finally(() => setLoading(false));
  }, [loadFeatured]);

  if (loading) {
    return <CardGridSkeleton count={6} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={retryFeatured} />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="No menu items available yet"
        description="Approved dishes from our partner kitchens will appear here soon."
        action={
          <Link
            href="/register"
            className={buttonVariants({ variant: "outline" })}
          >
            Become a Vendor
          </Link>
        }
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <MenuItemCard
            key={item._id}
            item={item}
            action={
              <MenuItemCardActions
                item={item}
                showOrderButton={isCustomer}
                onOrder={handleOrderClick}
              />
            }
          />
        ))}
      </div>
      <PlaceOrderDialog
        item={selectedItem}
        open={orderDialogOpen}
        onOpenChange={setOrderDialogOpen}
      />
    </>
  );
}
