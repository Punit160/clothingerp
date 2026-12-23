import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function FormSection({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("overflow-hidden rounded-lg border border-border bg-card shadow-soft", className)}>
      <h2 className="flex items-center gap-2 border-b border-border bg-secondary px-6 py-3 text-section font-semibold">
        <span className="h-4 w-1 rounded-full bg-primary" aria-hidden />
        {title}
      </h2>
      <div className="px-6 py-5">{children}</div>
    </section>
  );
}
