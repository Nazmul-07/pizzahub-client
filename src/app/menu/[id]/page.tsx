"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MapPin,
  Pizza,
  XCircle,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useMenuOrderAccess } from "@/components/menu/use-menu-order-access";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PlaceOrderDialog } from "@/components/customer/place-order-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { PageSkeleton } from "@/components/shared/loading-state";
import type { MenuItem } from "@/types";

function MenuItemDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const itemId = params?.id ?? "";
  const {
    session,
    isPending: sessionPending,
    canShowOrderButton,
  } = useMenuOrderAccess(true);

  const [item, setItem] = useState<MenuItem | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loadedItemId, setLoadedItemId] = useState<string | null>(null);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);

  const loadItem = useCallback(async () => {
    if (!itemId) return;

    try {
      const response = await api.menu.getById(itemId);
      setItem(response.data);
      setSelectedImage(0);
      setError(null);
      setRequiresAuth(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setRequiresAuth(true);
      } else {
        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load menu item details.",
        );
      }
    } finally {
      setLoadedItemId(itemId);
    }
  }, [itemId]);

  useEffect(() => {
    if (sessionPending) return;
    if (!session?.user) return;
    const timeoutId = window.setTimeout(() => {
      void loadItem();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [sessionPending, session?.user, loadItem]);

  const loading = loadedItemId !== itemId;
  const unauthenticated = !sessionPending && !session?.user;

  if (sessionPending || (loading && !unauthenticated)) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (requiresAuth || unauthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <Card className="text-center">
          <CardContent className="space-y-4 py-10">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
              <Lock className="size-6" />
            </div>
            <h1 className="text-xl font-bold">Sign in to view item details</h1>
            <p className="text-sm text-muted-foreground">
              The PizzaHub menu details endpoint requires an authenticated
              account. Please sign in to view full item details.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={`/login?redirect=${encodeURIComponent(`/menu/${itemId}`)}`}
                className={buttonVariants({ variant: "default" })}
              >
                Sign In
              </Link>
              <Link
                href="/menu"
                className={buttonVariants({ variant: "outline" })}
              >
                Back to Menu
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
        <Link
          href="/menu"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          Back to Menu
        </Link>
        <ErrorState
          title="Menu item unavailable"
          message={error || "This menu item could not be found."}
          onRetry={loadItem}
        />
      </div>
    );
  }

  const images = item.images ?? [];
  const activeImage = images[selectedImage] ?? images[0];
  const categoryLabel = CATEGORY_LABELS[item.category] ?? item.category;
  const canOrder = item.status === "approved" && item.isAvailable;

  const handleOrderClick = () => {
    if (sessionPending) return;

    if (!session?.user) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/menu/${itemId}`)}`,
      );
      return;
    }

    if (session.user.role !== "customer") {
      toast.error("Ordering is available only to customer accounts.");
      return;
    }

    setOrderDialogOpen(true);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div>
        <Link
          href="/menu"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="size-4" />
          Back to Menu
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-10">
        {/* Images */}
        <div className="space-y-3">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border/70 bg-secondary/60 shadow-sm">
            {activeImage ? (
              <Image
                src={activeImage}
                alt={item.itemName}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                <Pizza className="size-12 opacity-40" />
              </div>
            )}
          </div>

          {images.length > 1 ? (
            <div className="grid grid-cols-5 gap-2">
              {images.map((imgUrl, index) => (
                <button
                  key={imgUrl + index}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={selectedImage === index}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-lg border transition-all",
                    selectedImage === index
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : "opacity-75 hover:opacity-100",
                  )}
                >
                  <Image
                    src={imgUrl}
                    alt={`${item.itemName} thumbnail ${index + 1}`}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Details */}
        <div className="flex flex-col justify-between space-y-6 rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-7">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{categoryLabel}</Badge>
              {item.isAvailable ? (
                <Badge
                  variant="outline"
                  className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
                >
                  <CheckCircle2 className="size-3" />
                  Available
                </Badge>
              ) : (
                <Badge variant="destructive">
                  <XCircle className="size-3" />
                  Unavailable
                </Badge>
              )}
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
                {item.itemName}
              </h1>
              <p className="text-2xl font-semibold text-primary">
                ৳{item.price.toFixed(2)}
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0 text-primary" />
              <span>{item.location}</span>
            </div>

            <div className="border-t pt-4">
              <h2 className="mb-1.5 text-sm font-semibold text-foreground">
                Description
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t pt-5">
            <Link
              href="/menu"
              className={buttonVariants({ variant: "outline" })}
            >
              Browse More Items
            </Link>
            {canOrder && canShowOrderButton ? (
              <Button
                type="button"
                onClick={handleOrderClick}
              >
                Order Now
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      <PlaceOrderDialog
        item={item}
        open={orderDialogOpen}
        onOpenChange={setOrderDialogOpen}
      />
    </div>
  );
}

export default function MenuItemDetailPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MenuItemDetailContent />
    </Suspense>
  );
}
