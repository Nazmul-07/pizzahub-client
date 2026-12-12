"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  Search,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import type { AdminUser, PaginationMeta, UserRole } from "@/types";

type RoleFilter = "all" | Extract<UserRole, "customer" | "vendor">;
type BlockedFilter = "all" | "active" | "blocked";

const PAGE_LIMIT = 10;

interface BlockAction {
  user: AdminUser;
  isBlocked: boolean;
}

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function getUserTargetId(user: AdminUser): string {
  return user.id || user._id;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 0,
  });
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [blockedFilter, setBlockedFilter] = useState<BlockedFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detailUser, setDetailUser] = useState<AdminUser | null>(null);
  const [blockAction, setBlockAction] = useState<BlockAction | null>(null);
  const [updatingBlock, setUpdatingBlock] = useState(false);

  const requestSeqRef = useRef(0);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = searchInput.trim();
      setDebouncedSearch(next);
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadUsers = useCallback(async () => {
    const requestId = ++requestSeqRef.current;
    setLoading(true);
    setError(null);

    try {
      const response = await api.admin.listUsers({
        role: roleFilter === "all" ? undefined : roleFilter,
        search: debouncedSearch || undefined,
        page,
        limit: PAGE_LIMIT,
      });

      if (requestId !== requestSeqRef.current) return;

      setUsers(response.data ?? []);
      setPagination(
        response.pagination ?? {
          total: 0,
          page,
          limit: PAGE_LIMIT,
          totalPages: 0,
        },
      );
    } catch (err) {
      if (requestId !== requestSeqRef.current) return;
      setError(
        err instanceof ApiError ? err.message : "Failed to load users.",
      );
    } finally {
      if (requestId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [roleFilter, debouncedSearch, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadUsers();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadUsers]);

  const isSearchPending = searchInput.trim() !== debouncedSearch;
  const isBusyLoading = loading || isSearchPending;

  const handleConfirmBlock = async () => {
    if (!blockAction || updatingBlock || isSearchPending) return;
    if (blockAction.user.role === "admin") {
      toast.error("Admin accounts cannot be blocked.");
      setBlockAction(null);
      return;
    }

    setUpdatingBlock(true);
    try {
      const targetId = getUserTargetId(blockAction.user);
      const response = await api.admin.setUserBlocked(
        targetId,
        blockAction.isBlocked,
      );
      toast.success(
        response.message ||
          (blockAction.isBlocked
            ? "User blocked successfully."
            : "User unblocked successfully."),
      );
      setBlockAction(null);
      if (detailUser && getUserTargetId(detailUser) === targetId) {
        setDetailUser(null);
      }
      await loadUsers();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Failed to update user account status.",
      );
    } finally {
      setUpdatingBlock(false);
    }
  };

  const pageCustomerCount = users.filter((u) => u.role === "customer").length;
  const pageVendorCount = users.filter((u) => u.role === "vendor").length;
  const pageBlockedCount = users.filter((u) => u.isBlocked === true).length;

  const visibleUsers = users.filter((u) => {
    if (blockedFilter === "active") return !u.isBlocked;
    if (blockedFilter === "blocked") return u.isBlocked === true;
    return true;
  });

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
              User Management
            </h1>
            {!isBusyLoading && !error ? (
              <Badge variant="secondary">{pagination.total} total</Badge>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Inspect user accounts and block or unblock customer and vendor
            access.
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

      {/* Statistics Cards */}
      {!isBusyLoading && !error ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <Card>
            <CardContent className="flex items-center justify-between gap-2 py-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Total Users (Matching)
                </p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {pagination.total}
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <Users className="size-5" />
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between gap-2 py-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Customers (This Page)
                </p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {pageCustomerCount}
                </p>
              </div>
              <Badge variant="secondary">customer</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between gap-2 py-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Vendors (This Page)
                </p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {pageVendorCount}
                </p>
              </div>
              <Badge variant="secondary">vendor</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between gap-2 py-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Blocked (This Page)
                </p>
                <p className="mt-1 text-2xl font-bold text-destructive">
                  {pageBlockedCount}
                </p>
              </div>
              <Badge variant="destructive">blocked</Badge>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Filters & Search */}
      <div className="space-y-3">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <Tabs
              value={roleFilter}
              onValueChange={(val) => {
                setRoleFilter(val as RoleFilter);
                setBlockedFilter("all");
                setPage(1);
              }}
            >
              <TabsList className="flex h-auto flex-wrap justify-start gap-1">
                <TabsTrigger value="all">All Roles</TabsTrigger>
                <TabsTrigger value="customer">Customer</TabsTrigger>
                <TabsTrigger value="vendor">Vendor</TabsTrigger>
              </TabsList>
            </Tabs>

            <Tabs
              value={blockedFilter}
              onValueChange={(val) => setBlockedFilter(val as BlockedFilter)}
            >
              <TabsList className="flex h-auto flex-wrap justify-start gap-1">
                <TabsTrigger value="all">All Status</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="blocked">Blocked</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name or email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search users"
              className="pl-9"
            />
          </div>
        </div>

        {blockedFilter !== "all" ? (
          <p className="text-[11px] text-muted-foreground">
            Active/Blocked status filter applies to the {users.length} users on
            the current page.
          </p>
        ) : null}
      </div>

      {/* Table */}
      {isBusyLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadUsers} />
      ) : visibleUsers.length === 0 ? (
        <EmptyState
          title="No matching users"
          description={
            debouncedSearch || roleFilter !== "all" || blockedFilter !== "all"
              ? "Try adjusting your search query, role filter, or account status filter."
              : "Registered user accounts will appear here."
          }
          action={
            debouncedSearch ||
            roleFilter !== "all" ||
            blockedFilter !== "all" ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setRoleFilter("all");
                  setBlockedFilter("all");
                  setPage(1);
                }}
              >
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleUsers.map((user) => {
                  const canModerate =
                    user.role === "customer" || user.role === "vendor";

                  return (
                    <TableRow key={getUserTargetId(user)}>
                      <TableCell>
                        <div className="flex min-w-40 items-center gap-2.5">
                          <Avatar size="sm">
                            {user.image ? (
                              <AvatarImage src={user.image} alt={user.name} />
                            ) : null}
                            <AvatarFallback>
                              {getInitials(user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate font-medium text-foreground">
                            {user.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {user.email}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.subscriptionPlan ? (
                          <Badge
                            variant={
                              user.subscriptionPlan === "premium"
                                ? "default"
                                : "outline"
                            }
                            className="gap-1 capitalize"
                          >
                            {user.subscriptionPlan === "premium" ? (
                              <Crown className="size-3" />
                            ) : null}
                            {user.subscriptionPlan}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.isBlocked ? "destructive" : "outline"}
                        >
                          {user.isBlocked ? "Blocked" : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => setDetailUser(user)}
                          >
                            <Eye className="size-3.5" />
                            Details
                          </Button>

                          {canModerate ? (
                            user.isBlocked ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                onClick={() =>
                                  setBlockAction({ user, isBlocked: false })
                                }
                                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 dark:border-emerald-800 dark:text-emerald-300"
                              >
                                <CheckCircle2 className="size-3.5" />
                                Unblock
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="destructive"
                                size="xs"
                                onClick={() =>
                                  setBlockAction({ user, isBlocked: true })
                                }
                              >
                                <Ban className="size-3.5" />
                                Block
                              </Button>
                            )
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {pagination.totalPages > 1 ? (
            <div className="flex items-center justify-between border-t pt-4">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} total)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => {
                    setBlockedFilter("all");
                    setPage((p) => Math.max(1, p - 1));
                  }}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => {
                    setBlockedFilter("all");
                    setPage((p) => Math.min(pagination.totalPages, p + 1));
                  }}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* User Details Dialog */}
      <Dialog
        open={Boolean(detailUser)}
        onOpenChange={(open) => {
          if (!open) setDetailUser(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
            <DialogDescription>
              Inspect account metadata and current access status.
            </DialogDescription>
          </DialogHeader>

          {detailUser ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-3">
                <Avatar size="lg">
                  {detailUser.image ? (
                    <AvatarImage
                      src={detailUser.image}
                      alt={detailUser.name}
                    />
                  ) : null}
                  <AvatarFallback>
                    {getInitials(detailUser.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">
                    {detailUser.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {detailUser.email}
                  </p>
                </div>
                <Badge
                  variant={detailUser.isBlocked ? "destructive" : "outline"}
                >
                  {detailUser.isBlocked ? "Blocked" : "Active"}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Role</p>
                  <p className="font-medium capitalize text-foreground">
                    {detailUser.role}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Subscription Plan
                  </p>
                  <p className="font-medium capitalize text-foreground">
                    {detailUser.subscriptionPlan ?? "Not available"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Registered</p>
                  <p className="font-medium text-foreground">
                    {formatDate(detailUser.createdAt)}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">User ID</p>
                  <p className="truncate font-mono text-xs text-foreground">
                    {getUserTargetId(detailUser)}
                  </p>
                </div>
              </div>

              <DialogFooter>
                {detailUser.role === "customer" ||
                detailUser.role === "vendor" ? (
                  detailUser.isBlocked ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setBlockAction({ user: detailUser, isBlocked: false })
                      }
                    >
                      <CheckCircle2 className="size-4" />
                      Unblock User
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() =>
                        setBlockAction({ user: detailUser, isBlocked: true })
                      }
                    >
                      <Ban className="size-4" />
                      Block User
                    </Button>
                  )
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDetailUser(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Block / Unblock Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(blockAction)}
        onOpenChange={(open) => {
          if (!open && !updatingBlock) {
            setBlockAction(null);
          }
        }}
        title={
          blockAction?.isBlocked
            ? "Block this user?"
            : "Unblock this user?"
        }
        description={
          blockAction
            ? blockAction.isBlocked
              ? `Are you sure you want to block "${blockAction.user.name}" (${blockAction.user.email})? They will be prevented from accessing protected PizzaHub resources.`
              : `Are you sure you want to unblock "${blockAction.user.name}" (${blockAction.user.email})? Their access will be restored.`
            : ""
        }
        confirmLabel={
          blockAction?.isBlocked ? "Yes, Block User" : "Yes, Unblock User"
        }
        cancelLabel="Cancel"
        variant={blockAction?.isBlocked ? "destructive" : "default"}
        loading={updatingBlock}
        onConfirm={handleConfirmBlock}
      />
    </div>
  );
}
