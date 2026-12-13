"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HeroSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/menu?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/menu");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-border/80 bg-card p-1.5 shadow-sm sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Margherita, Pepperoni, Garlic Knots..."
          aria-label="Search menu items"
          className="h-10 border-0 bg-transparent pl-10 text-sm shadow-none focus-visible:ring-0"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="h-10 rounded-xl px-6 shadow-sm shadow-primary/20"
      >
        Search Menu
      </Button>
    </form>
  );
}
