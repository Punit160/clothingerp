import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/erp/breadcrumb";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions, badge, inset = false }: { title: string; description?: string; actions?: ReactNode; badge?: ReactNode; inset?: boolean }) {
  return (
    <div className={cn("shrink-0 bg-card px-6 py-5", inset ? "rounded-lg border border-border shadow-soft" : "border-b-2 border-border")}>
      <Breadcrumb />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="truncate text-page font-semibold tracking-tight text-foreground">{title}</h1>
            {badge}
          </div>
          {description ? <p className="mt-2 max-w-3xl text-erp text-muted-foreground">{description}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-3 print:hidden">{actions}</div>
      </div>
    </div>
  );
}
