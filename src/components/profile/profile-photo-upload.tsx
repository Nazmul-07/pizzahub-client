"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface ProfilePhotoUploadProps {
  imageUrl?: string | null;
  userName: string;
  onUpdated: () => Promise<void>;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Unable to update your profile photo. Please try again.";
}

export function ProfilePhotoUpload({
  imageUrl,
  userName,
  onUpdated,
}: ProfilePhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageOverride, setImageOverride] = useState<string | null | undefined>(
    undefined,
  );
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentImage = imageOverride !== undefined ? imageOverride : imageUrl;
  const displayedImage = previewUrl ?? currentImage;
  const busy = uploading || removing;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setErrorMessage(null);
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setErrorMessage("Choose a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setErrorMessage("The selected image must be 5 MB or smaller.");
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!selectedFile || busy) return;

    setUploading(true);
    setErrorMessage(null);
    try {
      const response = await api.profile.uploadPhoto(selectedFile);
      setImageOverride(response.data.image);
      setSelectedFile(null);
      setPreviewUrl(null);
      await onUpdated();
      toast.success(response.message || "Profile photo uploaded.");
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (busy) return;

    setRemoving(true);
    setErrorMessage(null);
    try {
      const response = await api.profile.removePhoto();
      setImageOverride(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      await onUpdated();
      toast.success(response.message || "Profile photo removed.");
    } catch (error) {
      const message = getErrorMessage(error);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <section
      aria-label="Profile photo"
      className="space-y-3 rounded-2xl border border-border/70 bg-muted/30 p-4"
    >
      <div className="flex flex-wrap items-center gap-4">
        <Avatar size="lg">
          {displayedImage ? (
            <AvatarImage src={displayedImage} alt={userName || "Profile"} />
          ) : null}
          <AvatarFallback>{getInitials(userName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground">Profile Photo</p>
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, or WebP up to 5 MB.
          </p>
        </div>
        {currentImage ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRemove}
            disabled={busy}
          >
            {removing ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
            Remove Photo
          </Button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
        disabled={busy}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          <ImagePlus className="size-4" />
          Choose Photo
        </Button>
        {selectedFile ? (
          <Button
            type="button"
            onClick={handleUpload}
            disabled={busy}
          >
            {uploading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Uploading...
              </>
            ) : (
              "Upload Photo"
            )}
          </Button>
        ) : null}
      </div>
      {selectedFile ? (
        <p className="truncate text-xs text-muted-foreground">
          Previewing: {selectedFile.name}
        </p>
      ) : null}
      {errorMessage ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {errorMessage}
        </p>
      ) : null}
    </section>
  );
}
