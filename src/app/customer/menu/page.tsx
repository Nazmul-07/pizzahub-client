"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  ShoppingBag,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { MENU_CATEGORIES } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlaceOrderDialog } from "@/components/customer/place-order-dialog";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { CardGridSkeleton } from "@/components/shared/loading-state";
import type { MenuCategory, MenuItem, PaginationMeta } from "@/types";

const PAGE_LIMIT = 9;

export default function CustomerMenuPage() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [category, setCategory] = useState<MenuCategory | "">("");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<MenuItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);

  const loadMenu = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const requestId = ++requestSeqRef.current;

    setLoading(true);
    setError(null);

    try {
      const response = await api.menu.list(
        {
          search: appliedSearch.trim() || undefined,
          category: category || undefined,
          page,
          limit: PAGE_LIMIT,
        },
        { signal: controller.signal },
      );

      if (controller.signal.aborted || requestId !== requestSeqRef.current) {
        return;
      }

      setItems(response.data ?? []);
      setPagination(
        response.pagination ?? {
          total: 0,
          page,
          limit: PAGE_LIMIT,
          totalPages: 0,
        },
      );
    } catch (err) {
      if (
        controller.signal.aborted ||
        requestId !== requestSeqRef.current ||
        (err instanceof Error && err.name === "AbortError")
      ) {
        return;
      }

      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load available menu items.",
      );
    } finally {
      if (!controller.signal.aborted && requestId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [appliedSearch, category, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMenu();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      abortControllerRef.current?.abort();
    };
  }, [loadMenu]);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setCategory("");
    setPage(1);
  };

  const handleOrderClick = (item: MenuItem) => {
    setSelectedItem(item);
    setOrderDialogOpen(true);
  };

  const hasFilters = Boolean(appliedSearch.trim() || category);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
            Available Menu
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a fresh dish from verified kitchens and schedule delivery.
          </p>
        </div>
        <Link
          href="/customer/orders"
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <ShoppingBag className="size-4" />
          View My Orders
        </Link>
      </div>

      {/* Search & Category Filter */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:flex-row sm:items-end sm:p-5"
      >
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="customer-menu-search">Search Menu</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="customer-menu-search"
              type="search"
              placeholder="Search pizzas, sides, or drinks..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="w-full space-y-1.5 sm:w-56">
          <Label htmlFor="customer-menu-category">Category</Label>
          <select
            id="customer-menu-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as MenuCategory | "");
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition-[border-color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="">All Categories</option>
            {MENU_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          {hasFilters ? (
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={handleReset}
            >
              <RotateCcw className="size-4" />
              Reset
            </Button>
          ) : null}
          <Button type="submit" size="default">
            Search
          </Button>
        </div>
      </form>

      {/* Menu Grid */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadMenu} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No menu items found"
          description={
            hasFilters
              ? "Try clearing your search or choosing another category."
              : "No approved menu items are currently available."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={handleReset}>
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <MenuItemCard
                key={item._id}
                item={item}
                action={
                  <Button
                    type="button"
                    size="sm"
                    disabled={!item.isAvailable}
                    onClick={() => handleOrderClick(item)}
                  >
                    Order Now
                  </Button>
                }
              />
            ))}
          </div>

          {pagination.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t pt-4">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} items)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <PlaceOrderDialog
        item={selectedItem}
        open={orderDialogOpen}
        onOpenChange={setOrderDialogOpen}
        onSuccess={() => {
          void loadMenu();
        }}
      />
    </div>
  );
}
