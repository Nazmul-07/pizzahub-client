import Link from "next/link";
import { PizzaHubLogo } from "@/components/brand/pizzahub-logo";

export function Footer() {
  return (
    <footer className="border-t border-foreground/10 bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 md:gap-8">
          {/* Brand */}
          <div className="col-span-2 space-y-4 sm:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center"
            >
              <PizzaHubLogo inverse />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-background/70">
              Discover handcrafted artisan pizzas, sides, and beverages from
              local kitchens—ordered fresh and delivered right to your door.
            </p>
          </div>

          {/* Explore */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-background">Explore</h3>
            <ul className="space-y-2.5 text-sm text-background/70">
              <li>
                <Link
                  href="/menu"
                  className="transition-colors hover:text-background"
                >
                  Browse Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=classic-pizza"
                  className="transition-colors hover:text-background"
                >
                  Classic Pizzas
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=specialty-pizza"
                  className="transition-colors hover:text-background"
                >
                  Specialty Pizzas
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=sides"
                  className="transition-colors hover:text-background"
                >
                  Sides &amp; Drinks
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-background">Account</h3>
            <ul className="space-y-2.5 text-sm text-background/70">
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-background"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-background"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/customer"
                  className="transition-colors hover:text-background"
                >
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/vendor"
                  className="transition-colors hover:text-background"
                >
                  Vendor Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-background/15 pt-6 text-xs text-background/60 sm:flex-row sm:items-center">
          <p>&copy; 2026 PizzaHub. All rights reserved.</p>
          <p>Freshly baked by verified local pizza vendors.</p>
        </div>
      </div>
    </footer>
  );
}
