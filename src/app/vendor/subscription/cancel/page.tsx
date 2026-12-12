import Link from "next/link";
import { XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function VendorSubscriptionCancelPage() {
  return (
    <div className="mx-auto max-w-xl py-8">
      <Card>
        <CardContent className="space-y-5 py-8 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <XCircle className="size-7" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">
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
