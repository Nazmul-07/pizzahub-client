"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Receipt,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { CATEGORY_LABELS } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import type { AdminUser, MenuItem, Transaction } from "@/types";

function formatAmount(amount: number, currency: string): string {
  const code = (currency || "USD").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toFixed(2)}`;
  }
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

export default function AdminOverviewPage() {
  const { data: session } = authClient.useSession();
  const mountedRef = useRef(true);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionsTotal, setTransactionsTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [menuRes, usersRes, txRes] = await Promise.all([
        api.admin.listMenuItems(),
        api.admin.listUsers({ page: 1, limit: 5 }),
        api.admin.listTransactions({ page: 1, limit: 5 }),
      ]);

      if (!mountedRef.current) return;

      setMenuItems(menuRes.data ?? []);
      setUsers(usersRes.data ?? []);
      setUsersTotal(usersRes.pagination?.total ?? 0);
      setTransactions(txRes.data ?? []);
      setTransactionsTotal(txRes.pagination?.total ?? 0);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load admin dashboard data.",
      );
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDashboard();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadDashboard]);

  const totalMenuItems = menuItems.length;
  const pendingMenuItems = menuItems.filter(
    (item) => item.status === "pending",
  ).length;
  const approvedMenuItems = menuItems.filter(
    (item) => item.status === "approved",
  ).length;
  const recentMenuItems = menuItems.slice(0, 5);

  const stats = [
    {
      label: "Total Menu Items",
      value: totalMenuItems,
      icon: UtensilsCrossed,
      tone: "text-primary bg-secondary",
    },
    {
      label: "Pending Menu Items",
      value: pendingMenuItems,
      icon: Clock,
      tone: "text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/60",
    },
    {
      label: "Approved Menu Items",
      value: approvedMenuItems,
      icon: CheckCircle2,
      tone: "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/60",
    },
    {
      label: "Total Users",
      value: usersTotal,
      icon: Users,
      tone: "text-primary bg-secondary",
    },
    {
      label: "Total Transactions",
      value: transactionsTotal,
      icon: Receipt,
      tone: "text-primary bg-secondary",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            {session?.user?.image ? (
              <AvatarImage
                src={session.user.image}
                alt={session.user.name}
              />
            ) : null}
            <AvatarFallback>
              {session?.user?.name?.trim().charAt(0).toUpperCase() || "A"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
              Admin Overview
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Monitor menu approvals, user accounts, and Stripe subscription
              transactions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/menu"
            className={buttonVariants({ variant: "default", size: "default" })}
          >
            Review Menu Queue
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/admin/users"
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            Manage Users
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 2xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Card key={idx}>
                <CardContent className="space-y-2 py-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-12" />
                </CardContent>
              </Card>
            ))}
          </div>
          <TableSkeleton rows={4} columns={5} />
          <TableSkeleton rows={4} columns={5} />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 2xl:grid-cols-5">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label}>
                  <CardContent className="flex items-center justify-between gap-2 py-4">
                    <div>
                      <p className="max-w-32 text-xs leading-snug font-medium text-muted-foreground">
                        {stat.label}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {stat.value}
                      </p>
                    </div>
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}
                    >
                      <Icon className="size-4" />
                    </span>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Recent Menu Items */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-lg font-semibold">
                Recent Menu Items
              </CardTitle>
              <Link
                href="/admin/menu"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {recentMenuItems.length === 0 ? (
                <div className="px-4 pb-6">
                  <EmptyState
                    title="No menu items submitted yet"
                    description="Menu submissions from vendors will appear here."
                  />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Vendor ID</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentMenuItems.map((item) => (
                      <TableRow key={item._id}>
                        <TableCell className="font-medium text-foreground">
                          {item.itemName}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {CATEGORY_LABELS[item.category] ?? item.category}
                        </TableCell>
                        <TableCell className="max-w-36 truncate font-mono text-xs text-muted-foreground">
                          {item.vendorId}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={item.status} />
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {formatDate(item.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Users Snapshot (backend does not guarantee sort order) */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-lg font-semibold">Users</CardTitle>
              <Link
                href="/admin/users"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Manage users
                <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {users.length === 0 ? (
                <div className="px-4 pb-6">
                  <EmptyState
                    title="No users found"
                    description="Registered accounts will appear here."
                  />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Registered</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u._id}>
                        <TableCell className="font-medium text-foreground">
                          {u.name}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {u.email}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize">
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={u.isBlocked ? "destructive" : "outline"}
                          >
                            {u.isBlocked ? "Blocked" : "Active"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {formatDate(u.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-lg font-semibold">
                Recent Transactions
              </CardTitle>
              <Link
                href="/admin/transactions"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {transactions.length === 0 ? (
                <div className="px-4 pb-6">
                  <EmptyState
                    title="No transactions yet"
                    description="Vendor subscription transactions will appear here."
                  />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendor ID</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((tx) => (
                      <TableRow key={tx._id}>
                        <TableCell className="max-w-36 truncate font-mono text-xs text-muted-foreground">
                          {tx.vendorId}
                        </TableCell>
                        <TableCell className="capitalize">{tx.plan}</TableCell>
                        <TableCell className="font-semibold text-foreground">
                          {formatAmount(tx.amount, tx.currency)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={tx.status} />
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                          {formatDate(tx.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
