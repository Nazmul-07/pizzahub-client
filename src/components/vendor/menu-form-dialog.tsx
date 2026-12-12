"use client";

import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { MENU_CATEGORIES } from "@/lib/constants";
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
import type { MenuCategory, MenuItem } from "@/types";

const MAX_IMAGES = 5;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface MenuFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialItem?: MenuItem | null;
  onSuccess: () => void;
}

export function MenuFormDialog({
  open,
  onOpenChange,
  initialItem = null,
  onSuccess,
}: MenuFormDialogProps) {
  const isEdit = Boolean(initialItem);

  const [itemName, setItemName] = useState(initialItem?.itemName ?? "");
  const [category, setCategory] = useState<MenuCategory>(
    initialItem?.category ?? "classic-pizza",
  );
  const [price, setPrice] = useState(
    initialItem ? String(initialItem.price) : "",
  );
  const [location, setLocation] = useState(initialItem?.location ?? "");
  const [description, setDescription] = useState(
    initialItem?.description ?? "",
  );
  const [isAvailable, setIsAvailable] = useState(
    initialItem?.isAvailable ?? true,
  );
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previousOpen, setPreviousOpen] = useState(open);
  const [previousInitialItem, setPreviousInitialItem] = useState(initialItem);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (open !== previousOpen || (open && initialItem !== previousInitialItem)) {
    setPreviousOpen(open);
    setPreviousInitialItem(initialItem);
    if (open) {
      setItemName(initialItem?.itemName ?? "");
      setCategory(initialItem?.category ?? "classic-pizza");
      setPrice(initialItem ? String(initialItem.price) : "");
      setLocation(initialItem?.location ?? "");
      setDescription(initialItem?.description ?? "");
      setIsAvailable(initialItem?.isAvailable ?? true);
      setSelectedFiles([]);
      setErrorMessage(null);
    }
  }

  const previewUrls = useMemo(
    () => selectedFiles.map((file) => URL.createObjectURL(file)),
    [selectedFiles],
  );

  useEffect(() => {
    return () => {
      for (const url of previewUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [previewUrls]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (submitting && !nextOpen) return;
    onOpenChange(nextOpen);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setErrorMessage(null);

    const combined = [...selectedFiles, ...files];
    if (combined.length > MAX_IMAGES) {
      setErrorMessage(`You can upload up to ${MAX_IMAGES} images.`);
      return;
    }

    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        setErrorMessage("Only JPEG, PNG, and WebP images are allowed.");
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setErrorMessage("Each image must be 5MB or smaller.");
        return;
      }
    }

    setSelectedFiles(combined);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setErrorMessage(null);

    const trimmedName = itemName.trim();
    const trimmedLocation = location.trim();
    const trimmedDescription = description.trim();
    const parsedPrice = Number(price);

    if (!trimmedName) {
      setErrorMessage("Item name is required.");
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage("Please enter a valid price greater than 0.");
      return;
    }

    if (!trimmedLocation) {
      setErrorMessage("Location is required.");
      return;
    }

    if (!trimmedDescription) {
      setErrorMessage("Description is required.");
      return;
    }

    if (!isEdit && selectedFiles.length === 0) {
      setErrorMessage("Please upload at least one image (JPEG, PNG, or WebP).");
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit && initialItem) {
        const response = await api.menu.update(initialItem._id, {
          itemName: trimmedName,
          category,
          price: parsedPrice,
          location: trimmedLocation,
          description: trimmedDescription,
          isAvailable,
        });
        toast.success(response.message || "Menu item updated successfully.");
      } else {
        const formData = new FormData();
        formData.append("itemName", trimmedName);
        formData.append("category", category);
        formData.append("price", String(parsedPrice));
        formData.append("location", trimmedLocation);
        formData.append("description", trimmedDescription);
        for (const file of selectedFiles) {
          formData.append("images", file);
        }

        const response = await api.menu.create(formData);
        toast.success(
          response.message || "Menu item submitted for admin approval.",
        );
      }

      onOpenChange(false);
      onSuccess();
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : isEdit
            ? "Failed to update menu item."
            : "Failed to create menu item.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-lg"
        showCloseButton={!submitting}
      >
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Menu Item" : "Add New Menu Item"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update your dish details or availability."
              : "New items are submitted as pending until approved by an admin."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              {errorMessage}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="menu-item-name">
              Item Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="menu-item-name"
              type="text"
              placeholder="Classic Margherita Pizza"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="menu-item-category">
                Category <span className="text-destructive">*</span>
              </Label>
              <select
                id="menu-item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as MenuCategory)}
                disabled={submitting}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition-[border-color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
              >
                {MENU_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="menu-item-price">
                Price (৳) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="menu-item-price"
                type="number"
                min="1"
                step="0.01"
                placeholder="450"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="menu-item-location">
              Location <span className="text-destructive">*</span>
            </Label>
            <Input
              id="menu-item-location"
              type="text"
              placeholder="Dhanmondi, Dhaka"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="menu-item-description">
              Description <span className="text-destructive">*</span>
            </Label>
            <textarea
              id="menu-item-description"
              rows={3}
              placeholder="Describe ingredients, crust style, and serving size..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
              className="min-h-24 w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              required
            />
          </div>

          {isEdit ? (
            <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2.5">
              <div>
                <Label
                  htmlFor="menu-item-available"
                  className="text-sm font-medium"
                >
                  Available for Ordering
                </Label>
                <p className="text-xs text-muted-foreground">
                  Turn off to temporarily hide this item from customers.
                </p>
              </div>
              <input
                id="menu-item-available"
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                disabled={submitting}
                className="size-4 accent-primary"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="menu-item-images">
                Images (1–5, max 5MB each){" "}
                <span className="text-destructive">*</span>
              </Label>

              <label
                htmlFor="menu-item-images"
                className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/30 bg-secondary/35 px-4 py-6 text-center transition-colors hover:bg-secondary/60 focus-within:ring-2 focus-within:ring-ring focus-within:outline-none"
              >
                <ImagePlus className="size-6 text-primary" />
                <span className="text-xs font-medium text-foreground">
                  Click to upload JPEG, PNG, or WebP images
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {selectedFiles.length} / {MAX_IMAGES} selected
                </span>
                <input
                  id="menu-item-images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileChange}
                  disabled={submitting || selectedFiles.length >= MAX_IMAGES}
                  className="sr-only"
                />
              </label>

              {previewUrls.length > 0 ? (
                <div className="grid grid-cols-5 gap-2 pt-1">
                  {previewUrls.map((url, idx) => (
                    <div
                      key={url}
                      className="relative aspect-square overflow-hidden rounded-lg border bg-muted"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Selected preview ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        disabled={submitting}
                        aria-label={`Remove image ${idx + 1}`}
                        className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full bg-black/75 text-white shadow-sm transition-colors hover:bg-black focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}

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
                  {isEdit ? "Saving..." : "Submitting..."}
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Menu Item"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
