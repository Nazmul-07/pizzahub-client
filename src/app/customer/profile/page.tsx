"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function isValidOptionalImageUrl(value: string): boolean {
  if (!value) return true;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export default function CustomerProfilePage() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;

  // Profile form state
  const [profileDraft, setProfileDraft] = useState<{
    userId: string;
    name: string;
    imageUrl: string;
  } | null>(null);
  const hasCurrentDraft = !!user && profileDraft?.userId === user.id;
  const name = hasCurrentDraft ? profileDraft?.name ?? "" : user?.name ?? "";
  const imageUrl = hasCurrentDraft ? profileDraft?.imageUrl ?? "" : user?.image ?? "";
  const updateProfileDraft = (
    updates: Partial<{ name: string; imageUrl: string }>,
  ) => {
    if (!user) return;
    setProfileDraft((current) => ({
      userId: user.id,
      name: current?.userId === user.id ? current.name : user.name ?? "",
      imageUrl: current?.userId === user.id ? current.imageUrl : user.image ?? "",
      ...updates,
    }));
  };
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleProfileSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (savingProfile) return;

    setProfileError(null);

    const trimmedName = name.trim();
    const trimmedImage = imageUrl.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setProfileError("Name must be between 2 and 100 characters.");
      return;
    }

    if (!isValidOptionalImageUrl(trimmedImage)) {
      setProfileError(
  "Please enter a valid https:// image URL, or leave it blank.",
);
      return;
    }

    setSavingProfile(true);
    try {
      const result = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || null,
      });

      if (result?.error) {
        const msg = result.error.message || "Failed to update profile.";
        setProfileError(msg);
        toast.error(msg);
        return;
      }

      await refetch();
      setProfileDraft(null);
      router.refresh();
      toast.success("Profile updated successfully.");
    } catch {
      const msg = "Unable to update profile right now. Please try again.";
      setProfileError(msg);
      toast.error(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRemoveImage = async () => {
    if (savingProfile) return;
    setProfileError(null);
    setSavingProfile(true);
    try {
      const result = await authClient.updateUser({
        image: null,
      });

      if (result?.error) {
        const msg = result.error.message || "Failed to remove profile image.";
        setProfileError(msg);
        toast.error(msg);
        return;
      }

      await refetch();
      setProfileDraft(null);
      router.refresh();
      toast.success("Profile image removed.");
    } catch {
      const msg = "Unable to remove profile image right now.";
      setProfileError(msg);
      toast.error(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (savingPassword) return;

    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError("Current password is required.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      setPasswordError("New password must be between 8 and 128 characters.");
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError(
        "New password must be different from your current password.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });

      if (result?.error) {
        const msg = result.error.message || "Failed to change password.";
        setPasswordError(msg);
        toast.error(msg);
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated successfully.");
    } catch {
      const msg = "Unable to change password right now. Please try again.";
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  if (isPending) {
    return (
      <div className="space-y-7">
        <div className="space-y-2">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your personal details, optional avatar URL, and account
          password.
        </p>
      </div>

      {/* Profile Information Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserIcon className="size-4 text-primary" />
              <CardTitle className="text-lg font-semibold">
                Profile Information
              </CardTitle>
            </div>
            <Badge variant="secondary" className="capitalize">
              {user?.role ?? "customer"}
            </Badge>
          </div>
          <CardDescription>
            Update your display name or optional profile image URL.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleProfileSubmit} noValidate>
          <CardContent className="space-y-4">
            {profileError ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                {profileError}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border/70 bg-muted/30 p-4">
              <Avatar size="lg">
                {imageUrl.trim() && isValidOptionalImageUrl(imageUrl.trim()) ? (
                  <AvatarImage src={imageUrl.trim()} alt={name || "User"} />
                ) : null}
                <AvatarFallback>
                  {getInitials(name || user?.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-foreground">
                  {name || "Customer"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email}
                </p>
              </div>
              {imageUrl.trim() ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveImage}
                  disabled={savingProfile}
                >
                  <Trash2 className="size-3.5" />
                  Remove Image
                </Button>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => updateProfileDraft({ name: e.target.value })}
                  disabled={savingProfile}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email Address</Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={user?.email ?? ""}
                  disabled
                  readOnly
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-image-url">
                Profile Image URL (Optional)
              </Label>
              <Input
                id="profile-image-url"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={imageUrl}
                onChange={(e) => updateProfileDraft({ imageUrl: e.target.value })}
                disabled={savingProfile}
              />
              <p className="text-xs text-muted-foreground">
                Provide a public image URL or leave blank to use your initials.
              </p>
            </div>
          </CardContent>

          <CardFooter className="mt-4 justify-end">
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Profile"
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Password Management Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-primary" />
            <CardTitle className="text-lg font-semibold">
              Change Password
            </CardTitle>
          </div>
          <CardDescription>
            Use a strong password with at least 8 characters.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handlePasswordSubmit} noValidate>
          <CardContent className="space-y-4">
            {passwordError ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                {passwordError}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="current-password">
                Current Password <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  disabled={savingPassword}
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showCurrentPassword
                      ? "Hide current password"
                      : "Show current password"
                  }
                >
                  {showCurrentPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="new-password">
                  New Password <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={savingPassword}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                    aria-label={
                      showNewPassword
                        ? "Hide new password"
                        : "Show new password"
                    }
                  >
                    {showNewPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-new-password">
                  Confirm New Password{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="confirm-new-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={savingPassword}
                    className="pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </CardContent>

          <CardFooter className="mt-4 justify-end">
            <Button type="submit" disabled={savingPassword}>
              {savingPassword ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Updating Password...
                </>
              ) : (
                "Update Password"
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
