import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, MapPin, Pizza } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
    <Card className="group/card h-full justify-between pt-0 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg">
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/70">
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={item.itemName}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover/card:scale-[1.035]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <Pizza className="size-10 opacity-40" />
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge
              variant="secondary"
              className="rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur-xs"
            >
              {categoryLabel}
            </Badge>
          </div>
        </div>

        <CardHeader className="pt-4">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-1 font-heading text-xl font-semibold">
              {item.itemName}
            </CardTitle>
            <span className="shrink-0 text-base font-bold text-primary">
              ৳{item.price.toFixed(2)}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pt-1">
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {item.description}
          </p>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{item.location}</span>
          </div>
        </CardContent>
      </div>

      <CardFooter className="mt-2 justify-between gap-2 border-t border-border/70 pt-4">
        <span className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span
            className={cn(
              "size-2 rounded-full",
              item.isAvailable ? "bg-emerald-500" : "bg-muted-foreground/50",
            )}
          />
          {item.isAvailable ? "Available now" : "Unavailable"}
        </span>
        {action ?? (
          <Link
            href={`/menu/${item._id}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            View Details
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </CardFooter>
    </Card>
  );
}
