import Link from "next/link";
import { Pizza } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-card text-card-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3 md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Pizza className="size-4" />
              </span>
              <span>
                Pizza<span className="text-primary">Hub</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Discover handcrafted artisan pizzas, sides, and beverages from
              local kitchens—ordered fresh and delivered right to your door.
            </p>
          </div>

          {/* Explore */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/menu"
                  className="transition-colors hover:text-primary"
                >
                  Browse Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=classic-pizza"
                  className="transition-colors hover:text-primary"
                >
                  Classic Pizzas
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=specialty-pizza"
                  className="transition-colors hover:text-primary"
                >
                  Specialty Pizzas
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=sides"
                  className="transition-colors hover:text-primary"
                >
                  Sides &amp; Drinks
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-primary"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-primary"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/customer"
                  className="transition-colors hover:text-primary"
                >
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/vendor"
                  className="transition-colors hover:text-primary"
                >
                  Vendor Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; 2026 PizzaHub. All rights reserved.</p>
          <p>Freshly baked by verified local pizza vendors.</p>
        </div>
      </div>
    </footer>
  );
}
