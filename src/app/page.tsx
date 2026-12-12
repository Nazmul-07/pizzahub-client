import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Clock,
  Flame,
  Heart,
  Leaf,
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
      <section className="relative overflow-hidden border-b border-border/70 bg-[#fbf7ef] dark:bg-background">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-x-10 gap-y-7 px-4 py-9 sm:px-6 sm:py-12 lg:grid-cols-12 lg:gap-y-0 lg:px-8 lg:py-16 xl:py-20">
          <div className="home-hero-copy relative z-10 lg:col-span-5">
            <p className="inline-flex items-center gap-2 whitespace-nowrap text-[0.6rem] font-bold tracking-[0.08em] text-primary uppercase sm:text-xs sm:tracking-[0.19em]">
              <span className="h-px w-5 bg-primary sm:w-7" />
              <span>
                Freshly baked <span aria-hidden="true">•</span> made with love
              </span>
            </p>

            <h1 className="mt-5 max-w-[13ch] font-heading text-[clamp(3rem,5.4vw,5.15rem)] leading-[0.98] tracking-[-0.055em] text-foreground">
              Every Slice Tells a{" "}
              <span className="text-primary">Delicious</span> Story.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Discover handcrafted pizzas made with fresh ingredients, bold
              flavors, and a passion for every slice.
            </p>
          </div>
          <div className="home-hero-image relative isolate mx-auto w-full max-w-2xl lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <div
              aria-hidden="true"
              className="absolute -inset-x-3 inset-y-4 rotate-2 rounded-[2rem] border border-primary/20 bg-secondary/70 sm:-inset-x-5"
            />
            <figure className="group relative aspect-[1.14] overflow-hidden rounded-[1.65rem] border border-border/70 bg-secondary shadow-[0_24px_70px_-35px_rgba(74,38,19,0.45)] sm:aspect-[1.28] lg:aspect-[1.08]">
              <Image
                src="/images/pizzahub-hero-pepperoni.jpg"
                alt="Freshly baked pepperoni pizza with golden melted cheese and crisp crust"
                fill
                sizes="(min-width: 1280px) 55vw, (min-width: 1024px) 52vw, calc(100vw - 2rem)"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                preload
                fetchPriority="high"
              />
              <figcaption className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/70 bg-[#fffaf2]/95 px-3.5 py-2.5 text-xs font-semibold text-[#30231d] shadow-lg backdrop-blur-sm sm:bottom-5 sm:left-5 sm:px-4 sm:py-3">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Flame className="size-4" />
                </span>{" "}
                Fresh from the oven
              </figcaption>
            </figure>
            <div
              aria-hidden="true"
              className="absolute -top-3 right-5 size-14 rounded-full border border-primary/25 sm:-top-5 sm:right-8 sm:size-[4.5rem]"
            />
          </div>
          <div className="relative z-10 lg:col-span-5 lg:col-start-1 lg:row-start-2">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/menu"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "shadow-md shadow-primary/15 transition-transform hover:-translate-y-0.5",
                )}
              >
                Explore Menu <ArrowRight className="size-4" />
              </Link>
              <Link
                href="#how-it-works"
                className={buttonVariants({ variant: "outline", size: "lg" })}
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
                <Truck className="size-4 text-primary" /> Fast delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="size-4 text-primary" /> Made with love
              </span>
            </div>
            <div className="mt-4">
              <HeroAccountAction />
            </div>
          </div>
        </div>
      </section>
      {/* Categories Section */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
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
            View all items <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
          {MENU_CATEGORIES.map((category) => (
            <Link
              key={category.value}
              href={`/menu?category=${category.value}`}
              className="group rounded-2xl border border-border/80 bg-card p-5 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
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
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      {/* Featured Menu Section */}
      <section className="border-y border-border/70 bg-muted/40">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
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
              Explore Full Menu <ArrowRight className="size-4" />
            </Link>
          </div>
          <FeaturedMenu />
        </div>
      </section>
      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
      >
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
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border/70 bg-secondary/70 p-6 sm:p-9 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
              <Store className="size-4" /> For Local Pizzerias &amp; Kitchens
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
              Register as Vendor <ArrowRight className="size-4" />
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
