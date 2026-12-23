"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex h-full items-center justify-center bg-background p-6">
      <section className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-center shadow-soft">
        <p className="text-section font-semibold text-foreground">This page could not be opened</p>
        <p className="mt-2 text-erp text-muted-foreground">The books are still saved. Try the page again, or go back to the dashboard.</p>
        <div className="mt-5 flex justify-center gap-3">
          <Button type="button" onClick={reset}>Try again</Button>
          <Button type="button" variant="secondary" onClick={() => { window.location.href = "/dashboard"; }}>Dashboard</Button>
        </div>
      </section>
    </div>
  );
}
