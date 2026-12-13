import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Clock,
  Coffee,
  Flame,
  Heart,
  Leaf,
  Pizza,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HeroAccountAction } from "@/components/home/hero-account-action";
import { FeaturedMenu } from "@/components/home/featured-menu";
import { HeroSearchForm } from "@/components/home/hero-search-form";
import type { MenuCategory } from "@/types";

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

function getCategoryIcon(category: MenuCategory) {
  switch (category) {
    case "classic-pizza":
      return Pizza;
    case "vegetarian-pizza":
      return Leaf;
    case "meat-lovers":
      return Flame;
    case "specialty-pizza":
      return Sparkles;
    case "sides":
      return UtensilsCrossed;
    case "beverages-desserts":
      return Coffee;
  }
}

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-[#fff4e8] via-background to-background dark:from-background">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-x-12 gap-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-y-0 lg:px-8 lg:py-20">
          <div className="home-hero-copy relative z-10 lg:col-span-5">
            <p className="inline-flex items-center gap-2 whitespace-nowrap text-[0.65rem] font-bold tracking-[0.14em] text-primary uppercase sm:text-xs">
              <span className="h-px w-6 bg-primary" />
              <span>
                Freshly baked <span aria-hidden="true">&bull;</span> made with
                love
              </span>
            </p>

            <h1 className="mt-4 max-w-[13ch] font-heading text-[clamp(2.75rem,5vw,4.75rem)] leading-[0.98] font-bold tracking-tight text-foreground">
              Every Slice Tells a{" "}
              <span className="text-primary">Delicious</span> Story.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
              Discover handcrafted wood-fired pizzas made with fresh
              ingredients, bold flavors, and verified local kitchens.
            </p>
          </div>

          <div className="home-hero-image relative isolate mx-auto w-full max-w-2xl lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <div
              aria-hidden="true"
              className="absolute -inset-x-3 inset-y-4 rotate-2 rounded-[2rem] border border-primary/20 bg-secondary/75 sm:-inset-x-5"
            />
            <figure className="group relative aspect-[1.15] overflow-hidden rounded-[1.75rem] border border-border/80 bg-secondary shadow-[0_24px_70px_-35px_rgba(32,33,36,0.35)] sm:aspect-[1.25] lg:aspect-[1.1]">
              <Image
                src="/images/hero-pizza.jpg"
                alt="Wood-fired artisan Margherita pizza with melted mozzarella and fresh basil"
                fill
                sizes="(min-width: 1280px) 55vw, (min-width: 1024px) 52vw, calc(100vw - 2rem)"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                preload
                fetchPriority="high"
              />
              <figcaption className="absolute bottom-4 left-4 inline-flex items-center gap-2.5 rounded-full border border-white/70 bg-[#fffaf2]/95 px-4 py-2.5 text-xs font-semibold text-[#202124] shadow-lg backdrop-blur-sm sm:bottom-5 sm:left-5">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Flame className="size-4" />
                </span>
                Fresh from the oven
              </figcaption>
            </figure>
            <div
              aria-hidden="true"
              className="absolute -top-3 right-5 size-14 rounded-full border border-primary/25 sm:-top-5 sm:right-8 sm:size-18"
            />
          </div>

          <div className="relative z-10 lg:col-span-5 lg:col-start-1 lg:row-start-2">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/menu"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "rounded-xl px-6 shadow-md shadow-primary/20 transition-transform hover:-translate-y-0.5",
                )}
              >
                Explore Menu <ArrowRight className="size-4" />
              </Link>
              <Link
                href="#how-it-works"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-xl bg-card px-5",
                )}
              >
                How It Works
              </Link>
            </div>

            <div className="mt-5 max-w-xl">
              <HeroSearchForm />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/70 pt-4 text-xs font-medium text-muted-foreground sm:gap-x-6">
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="size-4 text-primary" /> Fresh ingredients
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="size-4 text-primary" /> Scheduled delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="size-4 text-primary" /> Verified kitchens
              </span>
            </div>

            <div className="mt-4">
              <HeroAccountAction />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Curated Selections
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Browse by Category
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Jump straight to your favorite style of pizza, sides, or drinks.
            </p>
          </div>
          <Link
            href="/menu"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "rounded-full",
            )}
          >
            View all items <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
          {MENU_CATEGORIES.map((category) => {
            const Icon = getCategoryIcon(category.value);
            return (
              <Link
                key={category.value}
                href={`/menu?category=${category.value}`}
                className="group rounded-2xl border border-border/80 bg-card p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="font-sans text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                        {category.label}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {category.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Menu Section */}
      <section className="border-y border-border/70 bg-secondary/35">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                Kitchen Highlights
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Featured Menu Items
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Live, approved dishes available now across PizzaHub kitchens.
              </p>
            </div>
            <Link
              href="/menu"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "rounded-full bg-card",
              )}
            >
              Explore Full Menu <ArrowRight className="size-4" />
            </Link>
          </div>

          <FeaturedMenu />
        </div>
      </section>

      {/* Our Craft / About Story Section */}
      <section
        id="our-craft"
        className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-18 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="relative aspect-[1.2] overflow-hidden rounded-3xl border border-border/80 bg-muted shadow-md lg:col-span-6">
            <Image
              src="/images/artisan-kitchen.jpg"
              alt="Artisan pizza kitchen counter with hand-stretched dough and wood-fired oven"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="space-y-5 lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Our Craft &amp; Standards
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Crafted by independent local kitchens, verified for quality.
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              PizzaHub brings together neighborhood pizzerias and culinary
              makers on one trusted platform. Every menu submission is reviewed
              before going live so you always know what you are ordering.
            </p>

            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-2xs">
                <ShieldCheck className="mb-2 size-5 text-primary" />
                <h3 className="font-sans text-sm font-semibold text-foreground">
                  Admin-Reviewed Menus
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Dishes are moderated for accuracy, pricing, and availability.
                </p>
              </div>
              <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-2xs">
                <Flame className="mb-2 size-5 text-primary" />
                <h3 className="font-sans text-sm font-semibold text-foreground">
                  Direct Kitchen Fulfillment
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Vendors confirm and prepare your order directly for your
                  chosen date.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-border/70 bg-card/60 scroll-mt-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Simple Process
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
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
                <Card
                  key={item.step}
                  className="rounded-2xl border-border/80 bg-card shadow-xs"
                >
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                        <Icon className="size-5" />
                      </span>
                      <span className="font-mono text-xs font-bold text-primary/70">
                        STEP {item.step}
                      </span>
                    </div>
                    <CardTitle className="font-sans text-lg font-bold">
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
        </div>
      </section>

      {/* Vendor CTA Section */}
      <section className="mx-auto my-14 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#202124] p-7 text-white shadow-xl sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
              <Store className="size-4" /> For Local Pizzerias &amp; Kitchens
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Grow your pizza business on PizzaHub
            </h2>
            <p className="text-sm leading-relaxed text-[#b4aca1] sm:text-base">
              Publish your signature pizzas, manage incoming orders in real
              time, and upgrade to Premium anytime for unlimited menu listings.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "rounded-xl px-6 shadow-md shadow-primary/25",
              )}
            >
              Register as Vendor <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/menu"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white",
              )}
            >
              See Live Menu
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
