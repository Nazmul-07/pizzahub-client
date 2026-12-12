"use client";

import { useState } from "react";
import { CalendarDays, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MenuItem, Order } from "@/types";

const MAX_MESSAGE_LENGTH = 500;

function getTodayInDhaka(): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";

  return `${year}-${month}-${day}`;
}

function formatOrderError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 409) {
      return (
        err.message ||
        "You already have an active order for this item on that date."
      );
    }
    if (err.status === 403) {
      return (
        err.message || "You do not have permission to order this menu item."
      );
    }
    if (err.status === 400) {
      return (
        err.message || "Please check your delivery details and try again."
      );
    }
    return err.message;
  }

  return "Failed to place order. Please try again.";
}

interface PlaceOrderDialogProps {
  item: MenuItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (order: Order) => void;
}

export function PlaceOrderDialog({
  item,
  open,
  onOpenChange,
  onSuccess,
}: PlaceOrderDialogProps) {
  return (
    <PlaceOrderDialogContent
      key={`${open}:${item?._id ?? ""}`}
      item={item}
      open={open}
      onOpenChange={onOpenChange}
      onSuccess={onSuccess}
    />
  );
}

function PlaceOrderDialogContent({
  item,
  open,
  onOpenChange,
  onSuccess,
}: PlaceOrderDialogProps) {
  const minDate = getTodayInDhaka();

  const [deliveryDate, setDeliveryDate] = useState(minDate);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (submitting && !nextOpen) return;
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!item || submitting) return;

    setErrorMessage(null);

    const todayInDhaka = getTodayInDhaka();
    if (!deliveryDate || !/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)) {
      setErrorMessage("Please select a valid delivery date.");
      return;
    }

    if (deliveryDate < todayInDhaka) {
      setErrorMessage("Delivery date cannot be in the past.");
      return;
    }

    const trimmedAddress = deliveryAddress.trim();
    if (!trimmedAddress) {
      setErrorMessage("Delivery address is required.");
      return;
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      setErrorMessage(
        `Order message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const trimmedMessage = message.trim();
      const response = await api.customer.createOrder({
        itemId: item._id,
        deliveryDate,
        deliveryAddress: trimmedAddress,
        ...(trimmedMessage ? { message: trimmedMessage } : {}),
      });

      toast.success(response.message || "Order placed successfully!");
      onOpenChange(false);
      onSuccess?.(response.data);
    } catch (err) {
      const msg = formatOrderError(err);
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" showCloseButton={!submitting}>
        <DialogHeader>
          <DialogTitle>Place Order</DialogTitle>
          <DialogDescription>
            Schedule delivery for your selected PizzaHub item.
          </DialogDescription>
        </DialogHeader>

        {item ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">
                    {item.itemName}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary" className="text-[11px]">
                      {CATEGORY_LABELS[item.category] ?? item.category}
                    </Badge>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3 text-primary" />
                      {item.location}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-base font-bold text-primary">
                  ৳{item.price.toFixed(2)}
                </span>
              </div>
            </div>

            {errorMessage ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
              >
                {errorMessage}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="order-delivery-date">
                Delivery Date <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="order-delivery-date"
                  type="date"
                  min={minDate}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  disabled={submitting}
                  className="pl-9"
                  required
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                Must be today or a future date (Asia/Dhaka).
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="order-delivery-address">
                Delivery Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="order-delivery-address"
                type="text"
                placeholder="House, Road, Area, City"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="order-message">
                  Special Instructions (Optional)
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  {message.length}/{MAX_MESSAGE_LENGTH}
                </span>
              </div>
              <textarea
                id="order-message"
                rows={3}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder="Any delivery notes or spice preferences..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={submitting}
                className="min-h-24 w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  "Confirm Order"
                )}
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
