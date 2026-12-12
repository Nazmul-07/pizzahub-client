"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  Receipt,
  Search,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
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
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import type { PaginationMeta, Transaction, TransactionStatus } from "@/types";

type StatusFilter = "all" | TransactionStatus;

const PAGE_LIMIT = 10;

function formatAmount(amount: number, currency: string): string {
  const code = (currency || "BDT").toUpperCase();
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

function formatDateTime(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 0,
  });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [vendorInput, setVendorInput] = useState("");
  const [debouncedVendorId, setDebouncedVendorId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);

  const requestSeqRef = useRef(0);

  // Debounce vendorId filter
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = vendorInput.trim();
      setDebouncedVendorId(next);
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [vendorInput]);

  const loadTransactions = useCallback(async () => {
    const requestId = ++requestSeqRef.current;
    setLoading(true);
    setError(null);

    try {
      const response = await api.admin.listTransactions({
        status: statusFilter === "all" ? undefined : statusFilter,
        vendorId: debouncedVendorId || undefined,
        page,
        limit: PAGE_LIMIT,
      });

      if (requestId !== requestSeqRef.current) return;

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
      if (requestId !== requestSeqRef.current) return;
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load transactions.",
      );
    } finally {
      if (requestId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [statusFilter, debouncedVendorId, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTransactions();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadTransactions]);

  const isVendorSearchPending = vendorInput.trim() !== debouncedVendorId;
  const isBusyLoading = loading || isVendorSearchPending;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
              Transactions
            </h1>
            {!isBusyLoading && !error ? (
              <Badge variant="secondary">{pagination.total} total</Badge>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Inspect vendor Stripe subscription payment records across PizzaHub.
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

      {/* Total Card */}
      {!isBusyLoading && !error ? (
        <Card className="max-w-xs">
          <CardContent className="flex items-center justify-between gap-2 py-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Matching Transactions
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
      ) : null}

      {/* Status Filter & Vendor ID Filter */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <Tabs
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val as StatusFilter);
            setPage(1);
          }}
        >
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="paid">Paid</TabsTrigger>
            <TabsTrigger value="failed">Failed</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
            <TabsTrigger value="inactive">Inactive</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Filter by exact Vendor ID..."
            value={vendorInput}
            onChange={(e) => setVendorInput(e.target.value)}
            aria-label="Filter by Vendor ID"
            className="pl-9 font-mono text-xs"
          />
        </div>
      </div>

      {/* Content */}
      {isBusyLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadTransactions} />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description={
            statusFilter !== "all" || debouncedVendorId
              ? "Try changing the status tab or clearing the Vendor ID filter."
              : "Vendor subscription transactions will appear here once initiated."
          }
          action={
            statusFilter !== "all" || debouncedVendorId ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStatusFilter("all");
                  setVendorInput("");
                  setDebouncedVendorId("");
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
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Vendor ID</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx._id}>
                    <TableCell className="max-w-36 truncate font-mono text-xs text-muted-foreground">
                      {tx._id}
                    </TableCell>
                    <TableCell className="max-w-36 truncate font-mono text-xs text-muted-foreground">
                      {tx.vendorId}
                    </TableCell>
                    <TableCell className="capitalize">{tx.plan}</TableCell>
                    <TableCell className="font-semibold text-foreground">
                      {formatAmount(tx.amount, tx.currency)}
                    </TableCell>
                    <TableCell className="text-xs uppercase text-muted-foreground">
                      {tx.currency}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={tx.status} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDateTime(tx.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => setDetailTx(tx)}
                      >
                        <Eye className="size-3.5" />
                        Details
                      </Button>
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
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>
                <Button
                  type="button"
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

      {/* Transaction Details Dialog */}
      <Dialog
        open={Boolean(detailTx)}
        onOpenChange={(open) => {
          if (!open) setDetailTx(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
            <DialogDescription>
              Full Stripe subscription record as stored by the backend.
            </DialogDescription>
          </DialogHeader>

          {detailTx ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between rounded-lg border bg-muted/40 p-3">
                <div>
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="text-xl font-bold text-foreground">
                    {formatAmount(detailTx.amount, detailTx.currency)}
                  </p>
                </div>
                <StatusBadge status={detailTx.status} />
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Plan</p>
                  <p className="font-medium capitalize text-foreground">
                    {detailTx.plan}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Currency</p>
                  <p className="font-medium uppercase text-foreground">
                    {detailTx.currency}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">
                    Transaction ID
                  </p>
                  <p className="break-all font-mono text-xs text-foreground">
                    {detailTx._id}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">Vendor ID</p>
                  <p className="break-all font-mono text-xs text-foreground">
                    {detailTx.vendorId}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground">
                    Stripe Session ID
                  </p>
                  <p className="break-all font-mono text-xs text-foreground">
                    {detailTx.stripeSessionId}
                  </p>
                </div>
                {detailTx.stripeSubscriptionId ? (
                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted-foreground">
                      Stripe Subscription ID
                    </p>
                    <p className="break-all font-mono text-xs text-foreground">
                      {detailTx.stripeSubscriptionId}
                    </p>
                  </div>
                ) : null}
                <div>
                  <p className="text-xs text-muted-foreground">Created At</p>
                  <p className="text-xs font-medium text-foreground">
                    {formatDateTime(detailTx.createdAt)}
                  </p>
                </div>
                {detailTx.updatedAt ? (
                  <div>
                    <p className="text-xs text-muted-foreground">Updated At</p>
                    <p className="text-xs font-medium text-foreground">
                      {formatDateTime(detailTx.updatedAt)}
                    </p>
                  </div>
                ) : null}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDetailTx(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
