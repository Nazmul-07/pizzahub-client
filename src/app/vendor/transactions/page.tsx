"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Receipt,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import type { PaginationMeta, Transaction, TransactionStatus } from "@/types";

type StatusFilter = "all" | TransactionStatus;

const PAGE_LIMIT = 10;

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

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function VendorTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 0,
  });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.vendor.listTransactions({
        page,
        limit: PAGE_LIMIT,
      });
      setTransactions(response.data ?? []);
      setPagination(
        response.pagination ?? {
          total: 0,
          page,
          limit: PAGE_LIMIT,
          totalPages: 0,
        },
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load transaction history.",
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTransactions();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadTransactions]);

  const counts = {
    all: transactions.length,
    paid: transactions.filter((t) => t.status === "paid").length,
    pending: transactions.filter((t) => t.status === "pending").length,
    failed: transactions.filter((t) => t.status === "failed").length,
    cancelled: transactions.filter((t) => t.status === "cancelled").length,
    inactive: transactions.filter((t) => t.status === "inactive").length,
  };

  const filteredTransactions =
    statusFilter === "all"
      ? transactions
      : transactions.filter((t) => t.status === statusFilter);

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
            Transaction History
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your Stripe subscription payment records and statuses.
          </p>
        </div>

        <Link
          href="/vendor/subscription"
          className={buttonVariants({ variant: "outline", size: "default" })}
        >
          <CreditCard className="size-4" />
          Manage Subscription
        </Link>
      </div>

      {/* Overview Stats */}
      {!loading && !error ? (
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3 sm:gap-4">
          <Card>
            <CardContent className="flex items-center justify-between gap-2 py-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Total Transactions
                </p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {pagination.total}
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <Receipt className="size-5" />
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between gap-2 py-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Paid (This Page)
                </p>
                <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                  {counts.paid}
                </p>
              </div>
              <Badge variant="outline">paid</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between gap-2 py-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Pending (This Page)
                </p>
                <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-400">
                  {counts.pending}
                </p>
              </div>
              <Badge variant="outline">pending</Badge>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Status Filter Tabs (client-side on current page) */}
      {!loading && !error && transactions.length > 0 ? (
        <div className="space-y-1.5">
          <Tabs
            value={statusFilter}
            onValueChange={(val) => setStatusFilter(val as StatusFilter)}
          >
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
              <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
              <TabsTrigger value="paid">Paid ({counts.paid})</TabsTrigger>
              <TabsTrigger value="pending">
                Pending ({counts.pending})
              </TabsTrigger>
              <TabsTrigger value="failed">
                Failed ({counts.failed})
              </TabsTrigger>
              <TabsTrigger value="cancelled">
                Cancelled ({counts.cancelled})
              </TabsTrigger>
              <TabsTrigger value="inactive">
                Inactive ({counts.inactive})
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="text-[11px] text-muted-foreground">
            Status filter applies to the {transactions.length} transactions on
            the current page.
          </p>
        </div>
      ) : null}

      {/* Content */}
      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTransactions} />
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          title={
            transactions.length === 0
              ? "No transactions yet"
              : `No ${statusFilter} transactions on this page`
          }
          description={
            transactions.length === 0
              ? "Your Stripe subscription payments will appear here once initiated."
              : "Try switching to another status tab or navigating to another page."
          }
          action={
            transactions.length === 0 ? (
              <Link
                href="/vendor/subscription"
                className={buttonVariants({ variant: "default" })}
              >
                View Subscription Plans
              </Link>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStatusFilter("all")}
              >
                Show All on Page
              </Button>
            )
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Stripe Session</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((tx) => (
                  <TableRow key={tx._id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {tx._id}
                    </TableCell>
                    <TableCell className="capitalize">{tx.plan}</TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {formatAmount(tx.amount, tx.currency)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={tx.status} />
                    </TableCell>
                    <TableCell className="max-w-44 truncate font-mono text-xs text-muted-foreground">
                      {tx.stripeSessionId}
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {formatDateTime(tx.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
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
                    setStatusFilter("all");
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
                    setStatusFilter("all");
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
    </div>
  );
}
