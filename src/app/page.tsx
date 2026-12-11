import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Flame,
  Pizza,
  ShieldCheck,
  Sparkles,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeaturedMenu } from "@/components/home/featured-menu";
import { HeroSearchForm } from "@/components/home/hero-search-form";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Browse Verified Menus",
    description:
      "Search by dish, category, neighborhood, or price range across approved local pizza kitchens.",
    icon: UtensilsCrossed,
  },
  {
    step: "02",
    title: "Schedule Your Delivery",
    description:
      "Pick your preferred delivery date and address with clear, transparent order tracking.",
    icon: Clock,
  },
  {
    step: "03",
    title: "Fresh From the Oven",
    description:
      "Local vendors prepare your order fresh and confirm delivery right from their kitchen portal.",
    icon: Flame,
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-secondary/70 via-background to-background">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
              <Sparkles className="size-3.5 text-primary" />
              Artisan Pizzas From Local Kitchens
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Hot, handcrafted pizza{" "}
              <span className="text-primary">delivered your way.</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Explore wood-fired classics, gourmet specialty pies, and fresh
              sides from verified local vendors on PizzaHub.
            </p>

            <HeroSearchForm />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/menu"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-10 px-5",
                )}
              >
                Browse Full Menu
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 px-5",
                )}
              >
                Create Free Account
              </Link>
            </div>
          </div>

          {/* Visual Highlight Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl border bg-card p-6 shadow-md">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Pizza className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      PizzaHub Marketplace
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Admin-approved quality dishes
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  6 Categories
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-secondary/70 p-4">
                  <Flame className="mb-2 size-5 text-primary" />
                  <p className="text-sm font-semibold">Freshly Baked</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Made to order by independent pizzerias
                  </p>
                </div>
                <div className="rounded-xl bg-secondary/70 p-4">
                  <ShieldCheck className="mb-2 size-5 text-primary" />
                  <p className="text-sm font-semibold">Verified Vendors</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Every menu item reviewed before listing
                  </p>
                </div>
                <div className="col-span-2 flex items-center justify-between rounded-xl border bg-background p-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Ready to order or sell?
                    </p>
                    <p className="text-sm font-semibold text-foreground">
                      Join as a Customer or Vendor
                    </p>
                  </div>
                  <Link
                    href="/register"
                    className={buttonVariants({ size: "sm" })}
                  >
                    Get Started
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Jump straight to your favorite style of pizza, sides, or drinks.
            </p>
          </div>
          <Link
            href="/menu"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            View all items
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MENU_CATEGORIES.map((category) => (
            <Link
              key={category.value}
              href={`/menu?category=${category.value}`}
              className="group rounded-xl border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-foreground transition-colors group-hover:text-primary">
                    {category.label}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                </div>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Menu Section */}
      <section className="border-y bg-muted/30">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Featured Menu Items
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Live, approved dishes available now across PizzaHub kitchens.
              </p>
            </div>
            <Link
              href="/menu"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Explore Full Menu
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <FeaturedMenu />
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            How PizzaHub Works
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            From craving to doorstep in three straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="bg-card">
                <CardHeader>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-muted-foreground">
                      {item.step}
                    </span>
                  </div>
                  <CardTitle className="text-lg font-semibold">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Vendor CTA Section */}
      <section className="mx-auto mb-16 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border bg-secondary/70 p-8 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
              <Store className="size-4" />
              For Local Pizzerias &amp; Kitchens
            </div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Grow your pizza business on PizzaHub
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Publish your signature pizzas, manage incoming orders in real
              time, and upgrade to Premium anytime for unlimited menu listings.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className={buttonVariants({ variant: "default", size: "lg" })}
            >
              Register as Vendor
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/menu"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              See Live Menu
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
