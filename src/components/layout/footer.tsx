import Link from "next/link";
import { Mail, MapPin, Pizza } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#202124] text-[#f5efe6]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="space-y-4 md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-white"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Pizza className="size-5" />
              </span>
              <span className="font-heading text-xl">
                Pizza<span className="text-primary">Hub</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#b4aca1]">
              Handcrafted wood-fired pizzas, gourmet sides, and chilled
              beverages from verified local kitchens—ordered fresh and delivered
              to your door.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#b4aca1]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-primary" />
                Local Kitchen Network
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="size-3.5 text-primary" />
                support@pizzahub.app
              </span>
            </div>
          </div>

          {/* Explore */}
          <div className="space-y-3 md:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              Explore Menu
            </h3>
            <ul className="space-y-2.5 text-sm text-[#b4aca1]">
              <li>
                <Link
                  href="/menu"
                  className="transition-colors hover:text-white"
                >
                  Browse Full Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=classic-pizza"
                  className="transition-colors hover:text-white"
                >
                  Classic Pizzas
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=specialty-pizza"
                  className="transition-colors hover:text-white"
                >
                  Specialty Pizzas
                </Link>
              </li>
              <li>
                <Link
                  href="/menu?category=sides"
                  className="transition-colors hover:text-white"
                >
                  Sides &amp; Beverages
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div className="space-y-3 md:col-span-2">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              Portals
            </h3>
            <ul className="space-y-2.5 text-sm text-[#b4aca1]">
              <li>
                <Link
                  href="/customer"
                  className="transition-colors hover:text-white"
                >
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/vendor"
                  className="transition-colors hover:text-white"
                >
                  Vendor Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-white"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-white"
                >
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Craft */}
          <div className="space-y-3 md:col-span-2">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white uppercase">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-[#b4aca1]">
              <li>
                <Link
                  href="/#our-craft"
                  className="transition-colors hover:text-white"
                >
                  Our Craft
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="transition-colors hover:text-white"
                >
                  How It Works
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-white"
                >
                  Partner With Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9c9489] sm:flex-row">
          <p>&copy; 2026 PizzaHub. All rights reserved.</p>
          <p>Freshly baked by verified local pizza vendors.</p>
        </div>
      </div>
    </footer>
  );
}
