"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { MenuItem } from "@/types";

interface MenuItemCardActionsProps {
  item: MenuItem;
  showOrderButton: boolean;
  onOrder: (item: MenuItem) => void;
}

export function MenuItemCardActions({
  item,
  showOrderButton,
  onOrder,
}: MenuItemCardActionsProps) {
  return (
    <div className="flex items-center gap-2">
      <Link
        href={`/menu/${item._id}`}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        View Details
        <ArrowRight className="size-3.5" />
      </Link>
      {showOrderButton && item.status === "approved" && item.isAvailable ? (
        <Button type="button" size="sm" onClick={() => onOrder(item)}>
          Order Now
        </Button>
      ) : null}
    </div>
  );
}
