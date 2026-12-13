"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { MENU_CATEGORIES } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlaceOrderDialog } from "@/components/customer/place-order-dialog";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import {
  CardGridSkeleton,
  PageSkeleton,
} from "@/components/shared/loading-state";
import { toast } from "sonner";
import type { MenuCategory, MenuItem, PaginationMeta } from "@/types";

const PAGE_LIMIT = 12;

function canOrder(item: MenuItem): boolean {
  return item.status === "approved" && item.isAvailable;
}

function isValidCategory(value: string): value is MenuCategory {
  return MENU_CATEGORIES.some((cat) => cat.value === value);
}

function MenuBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending: sessionPending } = authClient.useSession();

  const urlSearch = searchParams.get("search") ?? "";
  const rawCategory = searchParams.get("category") ?? "";
  const urlCategory: MenuCategory | "" = isValidCategory(rawCategory)
    ? rawCategory
    : "";
  const urlLocation = searchParams.get("location") ?? "";
  const urlMinPrice = searchParams.get("minPrice") ?? "";
  const urlMaxPrice = searchParams.get("maxPrice") ?? "";
  const urlSort: "asc" | "desc" =
    searchParams.get("sort") === "asc" ? "asc" : "desc";
  const urlPage = Math.max(1, Number(searchParams.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [categoryInput, setCategoryInput] = useState<MenuCategory | "">(
    urlCategory,
  );
  const [locationInput, setLocationInput] = useState(urlLocation);
  const [minPriceInput, setMinPriceInput] = useState(urlMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(urlMaxPrice);
  const [sortInput, setSortInput] = useState<"asc" | "desc">(urlSort);
  const urlInputValues = [
    urlSearch,
    urlCategory,
    urlLocation,
    urlMinPrice,
    urlMaxPrice,
    urlSort,
  ] as const;
  const [previousUrlInputValues, setPreviousUrlInputValues] =
    useState(urlInputValues);

  if (urlInputValues.some((value, index) => value !== previousUrlInputValues[index])) {
    setPreviousUrlInputValues(urlInputValues);
    setSearchInput(urlSearch);
    setCategoryInput(urlCategory);
    setLocationInput(urlLocation);
    setMinPriceInput(urlMinPrice);
    setMaxPriceInput(urlMaxPrice);
    setSortInput(urlSort);
  }

  const [items, setItems] = useState<MenuItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestSeqRef = useRef(0);

  const fetchMenuItems = useCallback(async () => {
    abortControllerRef.current?.abort();

    const min = urlMinPrice !== "" ? Number(urlMinPrice) : undefined;
    const max = urlMaxPrice !== "" ? Number(urlMaxPrice) : undefined;

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0)) ||
      (min !== undefined && max !== undefined && min > max)
    ) {
      setValidationError(
        "Please enter a valid price range (min price cannot exceed max price).",
      );
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const requestId = ++requestSeqRef.current;

    setValidationError(null);
    setLoading(true);
    setError(null);

    try {
      const response = await api.menu.list(
        {
          search: urlSearch.trim() || undefined,
          category: urlCategory || undefined,
          location: urlLocation.trim() || undefined,
          minPrice: min,
          maxPrice: max,
          sort: urlSort,
          page: urlPage,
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
          page: urlPage,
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
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to load menu items right now.";
      setError(message);
    } finally {
      if (!controller.signal.aborted && requestId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [
    urlSearch,
    urlCategory,
    urlLocation,
    urlMinPrice,
    urlMaxPrice,
    urlSort,
    urlPage,
  ]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchMenuItems();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      abortControllerRef.current?.abort();
    };
  }, [fetchMenuItems]);

  const pendingOrderItemId = searchParams.get("orderItem");

  useEffect(() => {
    if (!pendingOrderItemId || sessionPending || loading) return;

    const timeoutId = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("orderItem");
      const query = params.toString();
      router.replace(query ? `/menu?${query}` : "/menu", { scroll: false });

      if (session?.user?.role !== "customer") {
        toast.error(
          session?.user
            ? "Ordering is available only to customer accounts."
            : "Please sign in with a customer account to place an order.",
        );
        return;
      }

      const item = items.find(
        (menuItem) => menuItem._id === pendingOrderItemId,
      );
      if (!item || !canOrder(item)) {
        toast.error("This menu item is no longer available for ordering.");
        return;
      }

      setSelectedItem(item);
      setOrderDialogOpen(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [
    items,
    loading,
    pendingOrderItemId,
    router,
    searchParams,
    session?.user,
    sessionPending,
  ]);

  const handleOrderClick = (item: MenuItem) => {
    if (sessionPending) return;

    if (!session?.user) {
      const returnParams = new URLSearchParams(searchParams.toString());
      returnParams.set("orderItem", item._id);
      const returnTo = `/menu?${returnParams.toString()}`;
      router.push(`/login?redirect=${encodeURIComponent(returnTo)}`);
      return;
    }

    if (session.user.role !== "customer") {
      toast.error("Ordering is available only to customer accounts.");
      return;
    }

    setSelectedItem(item);
    setOrderDialogOpen(true);
  };

  const pushQuery = (overrides: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const nextSearch =
      overrides.search !== undefined ? String(overrides.search) : searchInput;
    const nextCategory =
      overrides.category !== undefined
        ? String(overrides.category)
        : categoryInput;
    const nextLocation =
      overrides.location !== undefined
        ? String(overrides.location)
        : locationInput;
    const nextMinPrice =
      overrides.minPrice !== undefined
        ? String(overrides.minPrice)
        : minPriceInput;
    const nextMaxPrice =
      overrides.maxPrice !== undefined
        ? String(overrides.maxPrice)
        : maxPriceInput;
    const nextSort =
      overrides.sort !== undefined ? String(overrides.sort) : sortInput;
    const nextPage = overrides.page !== undefined ? Number(overrides.page) : 1;

    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextCategory) params.set("category", nextCategory);
    if (nextLocation.trim()) params.set("location", nextLocation.trim());
    if (nextMinPrice.trim()) params.set("minPrice", nextMinPrice.trim());
    if (nextMaxPrice.trim()) params.set("maxPrice", nextMaxPrice.trim());
    if (nextSort && nextSort !== "desc") params.set("sort", nextSort);
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    router.push(qs ? `/menu?${qs}` : "/menu");
  };

  const handleFilterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const min = minPriceInput !== "" ? Number(minPriceInput) : undefined;
    const max = maxPriceInput !== "" ? Number(maxPriceInput) : undefined;
    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0)) ||
      (min !== undefined && max !== undefined && min > max)
    ) {
      setValidationError(
        "Please enter a valid price range (min price cannot exceed max price).",
      );
      return;
    }
    setValidationError(null);
    pushQuery({ page: 1 });
  };

  const handleReset = () => {
    setSearchInput("");
    setCategoryInput("");
    setLocationInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setSortInput("desc");
    setValidationError(null);
    router.push("/menu");
  };

  const hasActiveFilters = Boolean(
    urlSearch ||
      urlCategory ||
      urlLocation ||
      urlMinPrice ||
      urlMaxPrice ||
      urlSort !== "desc",
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Explore the Menu
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Browse approved pizzas, sides, beverages, and desserts from local
          PizzaHub vendors.
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleFilterSubmit}
        className="space-y-5 rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-6"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal className="size-4 text-primary" />
          Search &amp; Filter
        </div>

        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-6">
          <div className="space-y-1.5 lg:col-span-2">
            <Label htmlFor="menu-search">Search</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="menu-search"
                type="search"
                placeholder="Item name or description..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="menu-category">Category</Label>
            <select
              id="menu-category"
              value={categoryInput}
              onChange={(e) => {
                const value = e.target.value as MenuCategory | "";
                setCategoryInput(value);
                pushQuery({ category: value, page: 1 });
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

          <div className="space-y-1.5">
            <Label htmlFor="menu-location">Location</Label>
            <Input
              id="menu-location"
              type="text"
              placeholder="City or area..."
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="menu-min-price">Min (৳)</Label>
              <Input
                id="menu-min-price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="menu-max-price">Max (৳)</Label>
              <Input
                id="menu-max-price"
                type="number"
                min="0"
                step="0.01"
                placeholder="Any"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="menu-sort">Sort by Price</Label>
            <select
              id="menu-sort"
              value={sortInput}
              onChange={(e) => {
                const value = e.target.value === "asc" ? "asc" : "desc";
                setSortInput(value);
                pushQuery({ sort: value, page: 1 });
              }}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition-[border-color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="desc">High to Low</option>
              <option value="asc">Low to High</option>
            </select>
          </div>
        </div>

        {validationError ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {validationError}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p aria-live="polite" className="text-xs text-muted-foreground">
            {loading
              ? "Loading menu items..."
              : `${pagination.total} ${pagination.total === 1 ? "item" : "items"} found`}
          </p>
          <div className="flex items-center gap-2">
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            ) : null}
            <Button type="submit" size="sm">
              Apply Filters
            </Button>
          </div>
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMenuItems} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No matching menu items"
          description={
            hasActiveFilters
              ? "Try adjusting your search keywords, category, location, or price range."
              : "No approved menu items are currently available."
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={handleReset}>
                Clear all filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <MenuItemCard
                key={item._id}
                item={item}
                action={
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/menu/${item._id}`}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      View Details
                      <ArrowRight className="size-3.5" />
                    </Link>
                    {canOrder(item) ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={sessionPending}
                        onClick={() => handleOrderClick(item)}
                      >
                        Order Now
                      </Button>
                    ) : null}
                  </div>
                }
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t pt-6">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => pushQuery({ page: pagination.page - 1 })}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => pushQuery({ page: pagination.page + 1 })}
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
      />
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MenuBrowser />
    </Suspense>
  );
}
