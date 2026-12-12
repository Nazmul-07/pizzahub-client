import Link from "next/link";
import { XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function VendorSubscriptionCancelPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <Card className="border-border/80 shadow-md">
        <CardContent className="space-y-5 py-8 text-center sm:p-10">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <XCircle className="size-7" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">
              Checkout Cancelled
            </h1>
            <p className="text-sm text-muted-foreground">
              Your Stripe Checkout session was cancelled. No changes were made
              to your subscription plan.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/vendor/subscription"
              className={buttonVariants({ variant: "default" })}
            >
              Return to Subscription
            </Link>
            <Link
              href="/vendor"
              className={buttonVariants({ variant: "outline" })}
            >
              Back to Dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
