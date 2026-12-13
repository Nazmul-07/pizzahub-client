import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, MapPin, Pizza } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { MenuItem } from "@/types";

export function MenuItemCard({
  item,
  action,
}: {
  item: MenuItem;
  action?: ReactNode;
}) {
  const primaryImage = item.images?.[0];
  const categoryLabel = CATEGORY_LABELS[item.category] ?? item.category;

  return (
    <Card className="group/card flex h-full flex-col justify-between rounded-2xl border-border/80 bg-card pt-0 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={item.itemName}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover/card:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <Pizza className="size-10 opacity-40" />
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent"
          />
          <div className="absolute top-3 left-3">
            <Badge
              variant="secondary"
              className="border border-white/40 bg-white/90 text-[#202124] shadow-xs backdrop-blur-sm"
            >
              {categoryLabel}
            </Badge>
          </div>
          <div className="absolute right-3 bottom-3">
            <span className="inline-flex items-center rounded-full bg-[#202124]/90 px-3 py-1 text-sm font-bold text-white shadow-sm backdrop-blur-xs">
              ৳{item.price.toFixed(2)}
            </span>
          </div>
        </div>

        <CardHeader className="pt-4 pb-1">
          <CardTitle className="line-clamp-1 font-sans text-lg font-bold tracking-tight text-foreground transition-colors group-hover/card:text-primary">
            {item.itemName}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3 pt-1">
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{item.location}</span>
          </div>
        </CardContent>
      </div>

      <CardFooter className="mt-3 justify-between gap-2 border-t border-border/60 bg-muted/30 px-4 py-3">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-semibold",
            item.isAvailable
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-muted-foreground",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              item.isAvailable ? "bg-emerald-500" : "bg-muted-foreground",
            )}
          />
          {item.isAvailable ? "Available now" : "Unavailable"}
        </span>
        {action ?? (
          <Link
            href={`/menu/${item._id}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-full bg-card hover:bg-primary hover:text-primary-foreground hover:border-primary",
            )}
          >
            View Details
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
