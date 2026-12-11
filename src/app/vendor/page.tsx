import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
};

export default function VendorPlaceholderPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold">Vendor Dashboard</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Protected vendor area. Dashboard features will be implemented in
        Milestone 6.
      </p>
    </div>
  );
}
